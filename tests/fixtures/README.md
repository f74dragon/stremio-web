`player.webm` is a silent, three-second, 160×90 solid-color video generated for
offline packaged-player verification. It contains no downloaded or personal media.
Reproduce with:

```powershell
ffmpeg -f lavfi -i 'color=c=0x28263d:s=160x90:r=10:d=3' -an -c:v libvpx -b:v 32k -y tests/fixtures/player.webm
```

FFmpeg is needed only to regenerate the fixture, not to run tests or build the app.
