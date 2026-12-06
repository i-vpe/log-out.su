param(
    [string]$StartUrl = 'https://log-out.su/',
    [string]$Destination = $PSScriptRoot
)

$allowedHosts = @('log-out.su', 'www.log-out.su', 'static.tildacdn.com', 'neo.tildacdn.com', 'ws.tildacdn.com', 'fonts.googleapis.com', 'fonts.gstatic.com')
$queue = [System.Collections.Generic.Queue[string]]::new()
$queued = [System.Collections.Generic.HashSet[string]]::new([System.StringComparer]::OrdinalIgnoreCase)
$downloaded = [System.Collections.Generic.List[object]]::new()

function Add-Url([string]$RawUrl, [Uri]$BaseUrl) {
    if ([string]::IsNullOrWhiteSpace($RawUrl) -or $RawUrl -match '^(#|mailto:|tel:|javascript:|data:)') { return }
    try {
        $uri = [Uri]::new($BaseUrl, $RawUrl)
        if ($uri.Scheme -notin @('http', 'https') -or $uri.Host -notin $allowedHosts) { return }
        if ($uri.Host -ne 'fonts.googleapis.com') {
            $uri = [Uri]$uri.GetLeftPart([UriPartial]::Path)
        }
        if ($queued.Add($uri.AbsoluteUri)) { $queue.Enqueue($uri.AbsoluteUri) }
    } catch { }
}

function Get-LocalPath([Uri]$Uri) {
    $path = $Uri.AbsolutePath.TrimStart('/')
    if ([string]::IsNullOrWhiteSpace($path) -or $path.EndsWith('/')) { $path = "$path/index.html" }
    if ($Uri.Host -in @('log-out.su', 'www.log-out.su')) { return (Join-Path $Destination $path) }
    if ($Uri.Host -eq 'fonts.googleapis.com' -and -not [string]::IsNullOrWhiteSpace($Uri.Query)) {
        $sha256 = [Security.Cryptography.SHA256]::Create()
        $hash = ([BitConverter]::ToString($sha256.ComputeHash([Text.Encoding]::UTF8.GetBytes($Uri.Query)))).Replace('-', '').Substring(0, 12).ToLowerInvariant()
        $sha256.Dispose()
        $path = "$path-$hash.css"
    }
    return (Join-Path $Destination (Join-Path '_external' (Join-Path $Uri.Host $path)))
}

Add-Url $StartUrl ([Uri]$StartUrl)
while ($queue.Count -gt 0) {
    $url = $queue.Dequeue()
    $uri = [Uri]$url
    $target = Get-LocalPath $uri
    $directory = Split-Path -Parent $target
    New-Item -ItemType Directory -Force -Path $directory | Out-Null
    try {
        Invoke-WebRequest -Uri $url -OutFile $target -MaximumRedirection 5 -Headers @{ 'User-Agent' = 'Mozilla/5.0 (compatible; local-reference-archiver/1.0)' } -ErrorAction Stop
        $downloaded.Add([PSCustomObject]@{ Url = $url; File = $target })
        $extension = [IO.Path]::GetExtension($target).ToLowerInvariant()
        if ($extension -in @('.html', '.htm', '.css', '.js', '.svg', '.json', '')) {
            $text = Get-Content -Raw -Encoding UTF8 -LiteralPath $target -ErrorAction SilentlyContinue
            if ($null -ne $text) {
                foreach ($match in [regex]::Matches($text, '(?is)(?:href|src|data-original|data-zoomable|data-img-zoom-url|data-bg|poster)\s*=\s*[\x22\x27]([^\x22\x27]+)[\x22\x27]|url\(\s*[\x22\x27]?([^\s\x22\x27\)]+)')) {
                    $candidate = if ($match.Groups[1].Success) { $match.Groups[1].Value } else { $match.Groups[2].Value }
                    Add-Url $candidate $uri
                }
            }
        }
    } catch {
        Write-Warning ('Download failed: {0}: {1}' -f $url, $_.Exception.Message)
    }
}

$downloaded | Sort-Object Url | Export-Csv -NoTypeInformation -Encoding UTF8 -LiteralPath (Join-Path $Destination 'downloaded-files.csv')
$downloaded.Count
