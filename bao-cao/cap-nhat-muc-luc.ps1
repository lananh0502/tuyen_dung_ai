# Mo bao cao bang Word, cap nhat muc luc / danh muc hinh / danh muc bang,
# luu lai va xuat them ban PDF.
#   powershell -ExecutionPolicy Bypass -File bao-cao\cap-nhat-muc-luc.ps1
param(
    [string]$Tep = (Join-Path $PSScriptRoot "BaoCao_Nhom03.docx")
)
$Tep = (Resolve-Path $Tep).Path
$pdf = [IO.Path]::ChangeExtension($Tep, ".pdf")
$word = New-Object -ComObject Word.Application
$word.Visible = $false
$word.DisplayAlerts = 0
try {
    $doc = $word.Documents.Open($Tep)
    # Cap nhat 2 lan: lan 1 dien noi dung, lan 2 so trang dung sau khi muc luc dai ra
    for ($i = 0; $i -lt 2; $i++) {
        foreach ($toc in $doc.TablesOfContents) { $toc.Update() }
        $doc.Fields.Update() | Out-Null
    }
    $doc.Save()
    $doc.ExportAsFixedFormat($pdf, 17)   # 17 = wdExportFormatPDF
    $trang = $doc.ComputeStatistics(2)   # 2 = wdStatisticPages
    $doc.Close()
    Write-Output "Da cap nhat: $Tep"
    Write-Output "PDF: $pdf"
    Write-Output "So trang: $trang"
}
finally {
    $word.Quit()
    [System.Runtime.InteropServices.Marshal]::ReleaseComObject($word) | Out-Null
}
