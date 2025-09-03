$fruits = @('apples', 'oranges', 'mangoes', 'jackfruit', 'banana')

for ($i = 1; $i -le 5000; $i++) {
    $timestamp = Get-Date -Format "yyyy-MM-dd HH:mm:ss"
    $quantity = Get-Random -Minimum 1 -Maximum 51
    $price = Get-Random -Minimum 1 -Maximum 21
    $fruit = $fruits | Get-Random
    
    $logEntry = "[$timestamp] $quantity $fruit sold for `$$price"
    Add-Content -Path ".\sample.log" -Value $logEntry
    
    $sleepTime = Get-Random -Minimum 100 -Maximum 1000
    Start-Sleep -Milliseconds $sleepTime
}