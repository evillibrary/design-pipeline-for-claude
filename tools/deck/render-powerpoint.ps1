# Renders a .pptx through PowerPoint (by automation) and, optionally, reads what PowerPoint sees.
# Run from any folder, for example:
#   powershell -ExecutionPolicy Bypass -File tools\deck\render-powerpoint.ps1 -Pptx deck.pptx -OutDir renders\deck
# Options:
#   -Width 1920        width of each slide PNG in pixels (height follows the slide's shape)
#   -Pdf out.pdf       also save a PDF
#   -EmbedTo out.pptx  also save a copy with its fonts embedded (fonts must be installed or loaded)
#   -Measure out.json  write every piece of text PowerPoint draws: font, size, colour, box, overflow
# PowerPoint must be installed. If PowerPoint is already open, it is left open.
param(
  [Parameter(Mandatory = $true)][string]$Pptx,
  [string]$OutDir = "",
  [int]$Width = 1920,
  [string]$Pdf = "",
  [string]$EmbedTo = "",
  [string]$Measure = ""
)
$ErrorActionPreference = "Stop"
$Pptx = (Resolve-Path $Pptx).Path

$app = New-Object -ComObject PowerPoint.Application
$wasOpen = $app.Presentations.Count -gt 0
# Open read-only, untitled = false, no window
$pres = $app.Presentations.Open($Pptx, -1, 0, 0)
try {
  $sw = $pres.PageSetup.SlideWidth
  $sh = $pres.PageSetup.SlideHeight
  $height = [int][Math]::Round($Width * $sh / $sw)

  if ($OutDir -ne "") {
    New-Item -ItemType Directory -Force $OutDir | Out-Null
    $OutDir = (Resolve-Path $OutDir).Path
    foreach ($s in $pres.Slides) {
      $name = "slide-{0:D2}.png" -f $s.SlideIndex
      $s.Export((Join-Path $OutDir $name), "PNG", $Width, $height)
    }
  }
  if ($Pdf -ne "") {
    $full = [System.IO.Path]::GetFullPath($Pdf)
    $pres.SaveCopyAs($full, 32)   # 32 = PDF
  }
  if ($EmbedTo -ne "") {
    $full = [System.IO.Path]::GetFullPath($EmbedTo)
    # 24 = .pptx; last argument: embed TrueType fonts
    $pres.SaveCopyAs($full, 24, -1)
  }
  if ($Measure -ne "") {
    $runs = New-Object System.Collections.ArrayList
    $boxes = New-Object System.Collections.ArrayList

    function Add-TextFrame($slideIndex, $shape, $tf, $where, $boxW, $boxH) {
      if (-not $tf.HasText) { return }
      $tr = $tf.TextRange
      $inner = $boxH - $tf.MarginTop - $tf.MarginBottom
      $over = ($tr.BoundHeight -gt ($inner + 2)) -and ($tf.AutoSize -eq 0)
      $offSlide = ($tr.BoundTop + $tr.BoundHeight -gt $sh + 1) -or ($tr.BoundLeft + $tr.BoundWidth -gt $sw + 1) -or ($tr.BoundTop -lt -1) -or ($tr.BoundLeft -lt -1)
      $isPh = $false
      try { $isPh = ($shape.Type -eq 14) } catch {}
      [void]$boxes.Add([ordered]@{
        slide = $slideIndex; shape = $shape.Name; where = $where; placeholder = $isPh
        text = $tr.Text; overflow = [bool]$over; offSlide = [bool]$offSlide
        left = $tr.BoundLeft; top = $tr.BoundTop; width = $tr.BoundWidth; height = $tr.BoundHeight
      })
      $n = $tr.Runs().Count
      for ($i = 1; $i -le $n; $i++) {
        $r = $tr.Runs($i)
        if ($r.Text.Trim() -eq "") { continue }
        $rgb = $r.Font.Color.RGB
        $hex = "#{0:X2}{1:X2}{2:X2}" -f ($rgb -band 0xFF), (($rgb -shr 8) -band 0xFF), (($rgb -shr 16) -band 0xFF)
        [void]$runs.Add([ordered]@{
          slide = $slideIndex; shape = $shape.Name; text = $r.Text
          font = $r.Font.Name; size = $r.Font.Size; bold = [bool]($r.Font.Bold -eq -1); colour = $hex
          left = $r.BoundLeft; top = $r.BoundTop; width = $r.BoundWidth; height = $r.BoundHeight
        })
      }
    }

    function Walk-Shape($slideIndex, $shape) {
      if ($shape.Type -eq 6) {   # group
        foreach ($g in $shape.GroupItems) { Walk-Shape $slideIndex $g }
        return
      }
      if ($shape.HasTable -eq -1) {
        $t = $shape.Table
        for ($r = 1; $r -le $t.Rows.Count; $r++) {
          for ($c = 1; $c -le $t.Columns.Count; $c++) {
            $cell = $t.Cell($r, $c).Shape
            Add-TextFrame $slideIndex $shape $cell.TextFrame "table" $cell.Width $cell.Height
          }
        }
        return
      }
      if ($shape.HasTextFrame -eq -1) {
        Add-TextFrame $slideIndex $shape $shape.TextFrame "shape" $shape.Width $shape.Height
      }
    }

    $slides = New-Object System.Collections.ArrayList
    foreach ($s in $pres.Slides) {
      foreach ($shape in $s.Shapes) { Walk-Shape $s.SlideIndex $shape }
      $pics = 0
      foreach ($shape in $s.Shapes) { if ($shape.Type -eq 13) { $pics++ } }
      [void]$slides.Add([ordered]@{ slide = $s.SlideIndex; layout = $s.CustomLayout.Name; shapes = $s.Shapes.Count; pictures = $pics })
    }
    $fonts = New-Object System.Collections.ArrayList
    foreach ($f in $pres.Fonts) { [void]$fonts.Add([ordered]@{ name = $f.Name; embedded = [bool]($f.Embedded -eq -1); embeddable = [bool]($f.Embeddable -eq -1) }) }
    $layouts = New-Object System.Collections.ArrayList
    foreach ($l in $pres.SlideMaster.CustomLayouts) { [void]$layouts.Add($l.Name) }

    $out = [ordered]@{
      file = [System.IO.Path]::GetFileName($Pptx); slideWidth = $sw; slideHeight = $sh
      slides = $slides; layouts = $layouts; fonts = $fonts; boxes = $boxes; runs = $runs
    }
    $json = $out | ConvertTo-Json -Depth 6
    [System.IO.File]::WriteAllText([System.IO.Path]::GetFullPath($Measure), $json, (New-Object System.Text.UTF8Encoding($false)))
  }
}
finally {
  $pres.Close()
  if (-not $wasOpen) { $app.Quit() }
  [void][System.Runtime.InteropServices.Marshal]::ReleaseComObject($app)
}
Write-Output "Rendered $Pptx"
