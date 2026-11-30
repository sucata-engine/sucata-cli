$OdinRoot = odin root
$OdinShared = "$OdinRoot\shared"

Set-Location $OdinShared

Remove-Item -Recurse -Force -ErrorAction SilentlyContinue http

& "$PSScriptRoot\..\install-luajit\win.cmd"
exit $LASTEXITCODE
