param([Parameter(Mandatory=$true)][string]$Source,[switch]$Subset,[int[]]$Pages = @(76,79,80,87,89,118,121,205,221,222,229,232,234,235))
$ErrorActionPreference = 'Stop'
Add-Type -AssemblyName System.Runtime.WindowsRuntime
$null = [Windows.Storage.StorageFile, Windows.Storage, ContentType=WindowsRuntime]
$null = [Windows.Data.Pdf.PdfDocument, Windows.Data.Pdf, ContentType=WindowsRuntime]
$null = [Windows.Storage.Streams.InMemoryRandomAccessStream, Windows.Storage.Streams, ContentType=WindowsRuntime]
$null = [Windows.Storage.Streams.DataReader, Windows.Storage.Streams, ContentType=WindowsRuntime]
$null = [Windows.Data.Pdf.PdfPageRenderOptions, Windows.Data.Pdf, ContentType=WindowsRuntime]
$op = [System.WindowsRuntimeSystemExtensions].GetMethods() | Where-Object { $_.Name -eq 'AsTask' -and $_.IsGenericMethod -and $_.GetParameters().Count -eq 1 -and $_.GetParameters()[0].ParameterType.Name -eq 'IAsyncOperation`1' } | Select-Object -First 1
$act = [System.WindowsRuntimeSystemExtensions].GetMethods() | Where-Object { $_.Name -eq 'AsTask' -and -not $_.IsGenericMethod -and $_.GetParameters().Count -eq 1 -and $_.GetParameters()[0].ParameterType.Name -eq 'IAsyncAction' } | Select-Object -First 1
function Await-Op($AsyncOperation, $Type) { $task = $op.MakeGenericMethod($Type).Invoke($null, @($AsyncOperation)); $task.Wait(); return $task.Result }
$destination = Join-Path $PSScriptRoot 'tables'
$null = New-Item -ItemType Directory -Path $destination -Force
$file = Await-Op ([Windows.Storage.StorageFile]::GetFileFromPathAsync($Source)) ([Windows.Storage.StorageFile])
$pdf = Await-Op ([Windows.Data.Pdf.PdfDocument]::LoadFromFileAsync($file)) ([Windows.Data.Pdf.PdfDocument])
$subsetIndex = 0
foreach ($printed in $Pages) {
 $pageIndex = $printed + 3
 if ($Subset) { $pageIndex = $subsetIndex; $subsetIndex++ }
 $page = $pdf.GetPage($pageIndex)
 $stream = New-Object Windows.Storage.Streams.InMemoryRandomAccessStream
 $options = New-Object Windows.Data.Pdf.PdfPageRenderOptions
 $options.DestinationWidth = 1188
 $act.Invoke($null, @($page.RenderToStreamAsync($stream, $options))).Wait()
 $reader = New-Object Windows.Storage.Streams.DataReader -ArgumentList $stream.GetInputStreamAt(0)
 $null = Await-Op ($reader.LoadAsync([uint32]$stream.Size)) ([uint32])
 $bytes = New-Object byte[] ([int]$stream.Size);$reader.ReadBytes($bytes)
 [System.IO.File]::WriteAllBytes((Join-Path $destination ('p-' + $printed + '.png')), $bytes)
 $reader.Dispose();$stream.Dispose();$page.Dispose()
}
Write-Output ($Pages.Count.ToString() + ' pages rendered locally.')
