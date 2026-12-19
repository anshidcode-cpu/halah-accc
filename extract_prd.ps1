$zipPath = 'C:/Users/ANSHID/Downloads/INT_Travels_Management_System_PRD.docx'
Add-Type -AssemblyName System.IO.Compression.FileSystem
$zip = [System.IO.Compression.ZipFile]::OpenRead($zipPath)
$entry = $zip.GetEntry('word/document.xml')
$reader = New-Object System.IO.StreamReader($entry.Open())
$xml = $reader.ReadToEnd()
$reader.Close()
$zip.Dispose()

[xml]$doc = $xml
$ns = @{w = 'http://schemas.openxmlformats.org/wordprocessingml/2006/main'}
$nodes = Select-Xml -Xml $doc -Namespace $ns -XPath '//w:t'
foreach ($node in $nodes) {
    $node.Node.InnerText
}
