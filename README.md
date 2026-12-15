<div align="center">

# 🌊 DALGA

**Dokuz bölge. Üç can. Son kapı yok.**

<img src="preview/Region6.png" width="30%" alt="Norveç fiyortları"> <img src="preview/Region7.png" width="30%" alt="Maldivler"> <img src="preview/Region8.png" width="30%" alt="Venedik">

### [▶ DALGA oyna](https://enesstalay.github.io/Dalga/)

**Android · WebGL · Çevrimdışı PWA · iOS önizlemesi**

</div>

Tekneyi parmağınla yönlendir, bayrakların arasından geç ve altınları topla. Bir kayanın yanından sıyrılmak 400 puana kadar kazandırır. Altı kapıyı art arda geçersen bir can geri alırsın. Canların tamsa sonraki dört kapıda puanın ikiye katlanır.

## Rotanı seç

- **Serbest** modda her yarış yeni bir parkur üretir. Her 15 kapıda bölge değişir.
- **Günlük** modda herkes aynı parkurda yarışır. Rota Türkiye saatiyle gece yarısında yenilenir. Tekne yükseltmeleri bu modda devre dışıdır.
- **Marina** içinde 20 tekne, üç yükseltme türü, günlük görevler ve Miçoluktan Amiralliğe uzanan altı rütbe bulunur.

Rekorlar ve ilerleme cihazda saklanır. Arkadaşlarınla puan karşılaştırmak için yarış sonunda rekor kodunu paylaşabilirsin.

## Bilgisayarda oyna

Depo kökünde Python 3 ile yerel sunucuyu başlat.

~~~sh
python -m http.server 8080 --bind 127.0.0.1 --directory android/src/main/assets
~~~

[Oyunu aç](http://127.0.0.1:8080) ve tekneyi fareyle sürükle veya yön tuşlarını kullan.

## Android

JDK 17 ve Android SDK 36 ile android klasöründe ./gradlew assembleDebug çalıştır. Windows için gradlew.bat kullan. OPPO AX7 gibi eski WebView sürümlerinde depo kökünden aşağıdaki yolu izle.

~~~sh
npm install --no-save esbuild@0.25.5
cd android
node ax7.cjs
./gradlew -Pax7 assembleDebug
~~~

## iPhone ve çevrimdışı web

~~~sh
python -m pip install Pillow
python iphone.py
~~~

- **PWA** için dist/Dalga-iPhone klasörünü HTTPS üzerinden sun. Safari’de ilk yükleme tamamlandığında Paylaş menüsünden Ana Ekrana Ekle seçeneğini kullan.
- **iOS** için macOS üzerinde ios klasöründe XcodeGen ile xcodegen generate çalıştır. Oluşan Dalga.xcodeproj dosyasını Xcode ile aç, imzalama ekibini seç ve cihazda derle. Hedef iOS 16 ve üzeri.

Android 8.0 sürümü OPPO AX7 üzerinde kısa bir yarışla denendi. iPhone 11 ekran ölçülerinde masaüstü WebKit testi yapıldı. Fiziksel iPhone testi ve Swift derlemesi bekliyor.

## Testler

~~~sh
node routes-test.cjs
node waterfront-test.cjs
node helm-test.cjs
~~~

WebKit testi için önce python iphone.py çalıştır. Ardından aşağıdaki komutlarla yarış kontrolünü, duraklatmayı ve sunucu kapandıktan sonra yeniden açılışı dene.

~~~sh
npm install --no-save playwright-core@1.66.0
npx playwright-core install webkit
node iphone11-test.cjs
~~~

3B sahneler [Three.js](android/src/main/assets/THREE-LICENSE.txt) ile çizilir.
