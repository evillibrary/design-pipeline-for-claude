# Makes every .ttf/.otf in a folder (and its subfolders) usable by PowerPoint and LibreOffice until
# you sign out or restart, without installing anything. -Remove takes them away again.
#   powershell -ExecutionPolicy Bypass -File tools\deck\load-fonts.ps1 -Folder examples\water-cycle-deck\fonts
#   powershell -ExecutionPolicy Bypass -File tools\deck\load-fonts.ps1 -Folder ... -Remove
# Start PowerPoint or LibreOffice after loading, so they see the fonts.
param([Parameter(Mandatory = $true)][string]$Folder, [switch]$Remove)
$ErrorActionPreference = "Stop"
Add-Type -Namespace Deck -Name Gdi -MemberDefinition @'
[DllImport("gdi32.dll", CharSet = CharSet.Unicode)] public static extern int AddFontResourceW(string file);
[DllImport("gdi32.dll", CharSet = CharSet.Unicode)] public static extern int RemoveFontResourceW(string file);
[DllImport("user32.dll")] public static extern IntPtr SendMessageTimeoutW(IntPtr hWnd, uint msg, IntPtr w, IntPtr l, uint flags, uint timeout, out IntPtr result);
'@
$n = 0
Get-ChildItem -Path $Folder -Recurse -Include *.ttf, *.otf | ForEach-Object {
  if ($Remove) { $r = [Deck.Gdi]::RemoveFontResourceW($_.FullName) } else { $r = [Deck.Gdi]::AddFontResourceW($_.FullName) }
  if ($r -gt 0) { $n++ } else { Write-Warning "Couldn't load $($_.Name)" }
}
# Tell running programs the font list changed (WM_FONTCHANGE to every top-level window).
$out = [IntPtr]::Zero
[void][Deck.Gdi]::SendMessageTimeoutW([IntPtr]0xffff, 0x001D, [IntPtr]::Zero, [IntPtr]::Zero, 2, 1000, [ref]$out)
if ($Remove) { Write-Output "Removed $n font files" } else { Write-Output "Loaded $n font files (until sign-out or restart)" }
