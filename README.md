<div align="center">

# GoConnector

### Simple file sharing over your local network

**Transfer files between computers and devices through a web browser — powered by Go.**

[English](#english) · [فارسی](#فارسی)

</div>

---

<a id="english"></a>

## English

### What is GoConnector?

GoConnector is a lightweight file-sharing tool for devices connected to the same Wi-Fi or local network (LAN). One computer runs the GoConnector server; other devices open its web interface in a browser to send files or download files from the shared list.

No separate Go installation is required on client devices.

### How it works

1. Start GoConnector on the **host computer**.
2. Connect the other devices to the same local network.
3. Open the GoConnector address in a browser on each device.
4. Choose files and upload them to the shared space.
5. The files appear in the shared list and can be downloaded by another connected device.

```text
Computer A (browser) ── upload ──┐
                                 ▼
                         GoConnector server
                         (host computer)
                                 ▲
Computer B (browser) ─ download ──┘
```

Uploaded files are stored on the host computer in the `Downloads` folder.

### Features

- Browser-based file sharing over a local network.
- Upload files from connected devices to one shared space.
- Browse the shared file list and download available files.
- Display devices that are currently connected to the server.
- Select files or use drag and drop.
- Glassmorphism-inspired web interface.
- No client-side Go installation required.

### Requirements

**Host computer**
- Windows, Linux, or macOS.
- Go installed (use a version compatible with `go.mod`).
- GoConnector project files.

**Other devices**
- A modern web browser.
- Connection to the same Wi-Fi or local network as the host.

### Run GoConnector

1. Download or clone this repository.
2. Open a terminal in the project folder — the folder containing `go.mod` and `main.go`.
3. Start the server:

```bash
go run .
```

On Windows, you can also double-click `start-goconnector.bat` to run the startup script included with the project.

Keep the server running while other devices are using GoConnector.

### Connect another device

On the host computer, open:

```text
http://localhost:8080
```

To connect from another device, find the host computer's local IPv4 address and open:

```text
http://<HOST-IP>:8080
```

For example, if the host address is `192.168.1.20`, open `http://192.168.1.20:8080` on the other device.

Both devices must be on the same local network. The host firewall may need to allow GoConnector on the private network.

### Project structure

```text
GoConnector/
├── backend/
│   ├── receiver.go
│   ├── sender.go
│   └── server.go
├── Downloads/          # Files uploaded to the host
├── frontend/
│   ├── index.html
│   ├── style.css
│   └── script.js
├── go.mod
├── main.go
├── start-goconnector.bat
└── README.md
```

### Network note

GoConnector is intended for use on a trusted local network. Do not expose it directly to the public internet unless appropriate authentication and secure transport have been implemented.

---

<a id="فارسی"></a>

## فارسی

<div dir="rtl" align="right">

### GoConnector چیست؟

GoConnector یک ابزار سبک برای انتقال فایل بین دستگاه‌هایی است که به یک شبکه Wi-Fi یا شبکه محلی (LAN) متصل هستند. یک کامپیوتر سرور GoConnector را اجرا می‌کند و دستگاه‌های دیگر با مرورگر وارد رابط وب آن می‌شوند تا فایل ارسال کنند یا فایل‌های موجود در فضای مشترک را دریافت کنند.

برای دستگاه‌هایی که فقط از طریق مرورگر متصل می‌شوند، نصب Go لازم نیست.

### نحوه کار

۱. برنامه GoConnector را روی **کامپیوتر میزبان** اجرا کنید.

۲. دستگاه‌های دیگر را به همان شبکه محلی متصل کنید.

۳. آدرس GoConnector را در مرورگر هر دستگاه باز کنید.

۴. فایل موردنظر را انتخاب و در فضای مشترک بارگذاری کنید.

۵. فایل در فهرست مشترک نمایش داده می‌شود و دستگاه دیگر می‌تواند آن را دریافت کند.

</div>

```text
کامپیوتر A (مرورگر) ── ارسال فایل ──┐
                                    ▼
                            سرور GoConnector
                            (کامپیوتر میزبان)
                                    ▲
کامپیوتر B (مرورگر) ── دریافت فایل ─┘
```

<div dir="rtl" align="right">

فایل‌های ارسال‌شده روی کامپیوتر میزبان و در پوشه `Downloads` ذخیره می‌شوند.

### امکانات

- انتقال فایل از طریق مرورگر و شبکه محلی.
- ارسال فایل از دستگاه‌های متصل به یک فضای مشترک.
- مشاهده فهرست فایل‌ها و دریافت آن‌ها.
- نمایش دستگاه‌های متصل به سرور.
- انتخاب فایل یا استفاده از قابلیت کشیدن و رها کردن (Drag & Drop).
- رابط کاربری با طراحی شیشه‌ای (Glassmorphism).
- بدون نیاز به نصب Go روی دستگاه‌های دریافت‌کننده.

### پیش‌نیازها

**کامپیوتر میزبان**
- ویندوز، لینوکس یا macOS.
- نصب Go با نسخه سازگار با فایل `go.mod`.
- فایل‌های پروژه GoConnector.

**دستگاه‌های دیگر**
- یک مرورگر به‌روز.
- اتصال به همان شبکه Wi-Fi یا شبکه محلی کامپیوتر میزبان.

### اجرای GoConnector

۱. مخزن پروژه را دانلود یا Clone کنید.

۲. ترمینال را در پوشه اصلی پروژه، یعنی پوشه‌ای که فایل‌های `go.mod` و `main.go` قرار دارند، باز کنید.

۳. سرور را با دستور زیر اجرا کنید:

</div>

```bash
go run .
```

<div dir="rtl" align="right">

در ویندوز می‌توانید به‌جای واردکردن دستور، روی فایل `start-goconnector.bat` دوبار کلیک کنید.

تا زمانی که دستگاه‌های دیگر از GoConnector استفاده می‌کنند، سرور باید در حال اجرا باشد.

### اتصال دستگاه دیگر

روی کامپیوتر میزبان، آدرس زیر را باز کنید:

</div>

```text
http://localhost:8080
```

<div dir="rtl" align="right">

برای اتصال از دستگاه دیگر، ابتدا آدرس IPv4 محلی کامپیوتر میزبان را پیدا کنید و آن را به‌جای `<HOST-IP>` در آدرس زیر قرار دهید:

</div>

```text
http://<HOST-IP>:8080
```

<div dir="rtl" align="right">

برای مثال، اگر آدرس کامپیوتر میزبان `192.168.1.20` باشد، در مرورگر دستگاه دیگر این آدرس را باز کنید:

</div>

```text
http://192.168.1.20:8080
```

<div dir="rtl" align="right">

هر دو دستگاه باید به یک شبکه محلی متصل باشند. ممکن است لازم باشد در تنظیمات فایروال ویندوز، اجازه دسترسی GoConnector در شبکه خصوصی را فعال کنید.

### ساختار پروژه

</div>

```text
GoConnector/
├── backend/
│   ├── receiver.go
│   ├── sender.go
│   └── server.go
├── Downloads/          # فایل‌های دریافت‌شده روی میزبان
├── frontend/
│   ├── index.html
│   ├── style.css
│   └── script.js
├── go.mod
├── main.go
├── start-goconnector.bat
└── README.md
```

<div dir="rtl" align="right">

### نکته شبکه و امنیت

GoConnector برای استفاده در شبکه محلی مورداعتماد طراحی شده است. بدون پیاده‌سازی احراز هویت و ارتباط امن، سرور را مستقیماً در معرض اینترنت عمومی قرار ندهید.

</div>

---

<div align="center">

**GoConnector — Local file sharing, made simple.**

</div>
