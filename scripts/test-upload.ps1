$filePath = "C:\Users\Aseuro\Downloads\img6.jpg"
$uri = "http://localhost:8080/v1/uploads"

Add-Type -AssemblyName System.Net.Http

$httpClient = New-Object System.Net.Http.HttpClient
$content = New-Object System.Net.Http.MultipartFormDataContent

$fileStream = [System.IO.File]::OpenRead($filePath)
$fileContent = New-Object System.Net.Http.StreamContent($fileStream)
$fileContent.Headers.ContentType = [System.Net.Http.Headers.MediaTypeHeaderValue]::Parse("image/jpeg")
$content.Add($fileContent, "file", "img6.jpg")

try {
    $response = $httpClient.PostAsync($uri, $content).Result
    $responseContent = $response.Content.ReadAsStringAsync().Result
    
    Write-Host "Status: $($response.StatusCode)"
    Write-Host "Response: $responseContent"
} catch {
    Write-Host "Error: $_"
} finally {
    $fileStream.Close()
    $httpClient.Dispose()
}
