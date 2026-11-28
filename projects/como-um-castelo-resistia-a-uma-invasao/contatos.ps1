# Folhas de contato dos PNGs já renderizados pelo pack, para revisão visual.
Add-Type -AssemblyName System.Drawing
$projectDir = $PSScriptRoot
$frames = @(Get-ChildItem -LiteralPath (Join-Path $projectDir 'render\quadros') -Filter 'cena*.png' | Sort-Object Name)
if ($frames.Count -eq 0) { throw 'Gere os quadros pelo comando de render do pack primeiro.' }
$tileWidth = 320
$tileHeight = 569
$labelHeight = 28
$font = [System.Drawing.Font]::new('Segoe UI', 12)
$brush = [System.Drawing.Brushes]::White
for ($start = 0; $start -lt $frames.Count; $start += 16) {
    $count = [Math]::Min(16, $frames.Count - $start)
    $rows = [int][Math]::Ceiling($count / 4.0)
    $canvas = [System.Drawing.Bitmap]::new((4 * $tileWidth), ($rows * ($tileHeight + $labelHeight)))
    $graphics = [System.Drawing.Graphics]::FromImage($canvas)
    $graphics.Clear([System.Drawing.Color]::FromArgb(21, 33, 44))
    $graphics.InterpolationMode = [System.Drawing.Drawing2D.InterpolationMode]::HighQualityBicubic
    for ($offset = 0; $offset -lt $count; $offset++) {
        $frame = $frames[$start + $offset]
        $x = ($offset % 4) * $tileWidth
        $y = [int][Math]::Floor($offset / 4.0) * ($tileHeight + $labelHeight)
        $picture = [System.Drawing.Image]::FromFile($frame.FullName)
        $graphics.DrawImage($picture, [System.Drawing.Rectangle]::new($x, ($y + $labelHeight), $tileWidth, $tileHeight))
        $graphics.DrawString($frame.BaseName, $font, $brush, [single]($x + 8), [single]($y + 2))
        $picture.Dispose()
    }
    $page = [int]($start / 16) + 1
    $target = Join-Path $projectDir ('render\contato-{0:00}.png' -f $page)
    $canvas.Save($target, [System.Drawing.Imaging.ImageFormat]::Png)
    $graphics.Dispose()
    $canvas.Dispose()
    Write-Output $target
}
$font.Dispose()
