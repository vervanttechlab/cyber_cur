# Convert .docx files to PDF with installed Microsoft Word
param([Parameter(Mandatory)][string[]]$Docx)
$ErrorActionPreference = 'Stop'
$word = New-Object -ComObject Word.Application
$word.Visible = $false
try {
  foreach ($f in $Docx) {
    $in = (Resolve-Path $f).Path
    $out = [System.IO.Path]::ChangeExtension($in, '.pdf')
    $doc = $word.Documents.Open($in, $false, $true)
    $doc.SaveAs([ref]$out, [ref]17)   # 17 = wdFormatPDF
    $doc.Close([ref]0)
    "PDF: $out"
  }
} finally { $word.Quit(); [System.Runtime.InteropServices.Marshal]::ReleaseComObject($word) | Out-Null }
