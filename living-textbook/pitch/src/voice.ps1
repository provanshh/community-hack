# Narration for the pitch video: one WAV per subtitle cue, spoken by a Windows voice (offline).
# Each clip must fit its cue; a clip that is too long is spoken again a little faster.
#   pwsh pitch/src/voice.ps1 [-Voice "Microsoft Zira"] [-Only 3]
param([string]$Voice = "Microsoft Zira", [int]$Only = 0)
Add-Type -AssemblyName System.Speech
$root = Split-Path -Parent $PSScriptRoot
$srt = Get-Content "$root\Living-Textbook-Pitch.srt" -Raw -Encoding UTF8
$out = "$root\assets\voice"; New-Item -ItemType Directory -Force $out | Out-Null
# words read better spoken differently than written
$say = @{ 'AR in education' = 'augmented reality in education'; '350 billion dollars' = 'three hundred and fifty billion dollars'; 'GCC' = 'G.C.C.'; 'API' = 'A.P.I.'; ' AI ' = ' A.I. '; '…' = '...' }
# long cues: a shorter spoken line, so the narrator keeps a calm pace (the subtitle stays as it is)
$spoken = @{
  2 = "But a page can't move, talk, or answer you."
  7 = "Chatbots get numbers wrong. Most tools are English-only."
  22 = "Story pages become short films."
  24 = "121 books. Over 16,000 diagrams."
  25 = "Search in English or Hindi. No app needed."
  27 = "In testing, it read every key number right, and caught all 234 planted mistakes."
  29 = "Students without tutors. Teachers without labs. Parents at home."
  30 = "And learners with disabilities."
  34 = "Edtech is heading to 350 billion dollars by 2030, and A.R. learning grows fast."
  36 = "Over 400,000 students, 185 nationalities, and 100 new schools by 2033."
  37 = "Next: Arabic, school pilots, then the Gulf and India."
}
$fmt = New-Object System.Speech.AudioFormat.SpeechAudioFormatInfo(44100, [System.Speech.AudioFormat.AudioBitsPerSample]::Sixteen, [System.Speech.AudioFormat.AudioChannel]::Mono)
$cues = [regex]::Matches($srt, '(\d+)\r?\n(\d\d):(\d\d):(\d\d),(\d\d\d) --> (\d\d):(\d\d):(\d\d),(\d\d\d)\r?\n(.+)')
$list = @()
foreach ($m in $cues) {
  $i = [int]$m.Groups[1].Value; if ($Only -and $i -ne $Only) { continue }
  $a = [int]$m.Groups[3].Value * 60 + [int]$m.Groups[4].Value + [int]$m.Groups[5].Value / 1000
  $b = [int]$m.Groups[7].Value * 60 + [int]$m.Groups[8].Value + [int]$m.Groups[9].Value / 1000
  $text = ' ' + $(if ($spoken.ContainsKey($i)) { $spoken[$i] } else { $m.Groups[10].Value.Trim() }) + ' '
  foreach ($k in $say.Keys) { $text = $text.Replace($k, $say[$k]) }
  $room = $b - $a - 0.15
  $file = "$out\cue{0:D2}.wav" -f $i
  foreach ($rate in 0, 1, 2, 3, 4) {
    $s = New-Object System.Speech.Synthesis.SpeechSynthesizer
    $s.SelectVoice($Voice); $s.Rate = $rate; $s.Volume = 100
    $s.SetOutputToWaveFile($file, $fmt); $s.Speak($text.Trim()); $s.Dispose()
    $secs = ((Get-Item $file).Length - 44) / (44100 * 2)
    if ($secs -le $room) { break }
  }
  $list += "{0}`t{1:F3}`t{2:F2}`t{3}" -f $file, $a, $secs, $rate
  "cue $i at $a s: $([math]::Round($secs,2)) s of $([math]::Round($room,2)) s (rate $rate)"
}
$list | Set-Content "$out\cues.tsv" -Encoding UTF8
