<div align="center">
  <h1>GoConnector</h1>
  <p><strong>Local Network File Sharing · اشتراک‌گذاری فایل در شبکه محلی</strong></p>
  <p>
    <a href="#english">🇬🇧 English</a>
    &nbsp;·&nbsp;
    <a href="#persian">🇮🇷 فارسی</a>
  </p>
  <p>
    <img src="https://img.shields.io/badge/Backend-Go-00ADD8?logo=go&logoColor=white" alt="Backend: Go">
    <img src="https://img.shields.io/badge/Frontend-HTML%20%7C%20CSS%20%7C%20JavaScript-E34F26" alt="Frontend">
    <img src="https://img.shields.io/badge/Network-Local%20LAN-6C63FF" alt="Local network">
  </p>
  <p><em>One local server. Multiple devices. A shared file space.</em></p>
</div>

---

<table>
<tr>
<td width="50%" valign="top">

<h2 id="english">🇬🇧 English</h2>

<h3>📦 About</h3>
<p><strong>GoConnector</strong> is a lightweight file-sharing project for devices connected to the same Wi-Fi network or local area network (LAN). A Go server runs on one computer and provides a browser-based interface. Other devices connect to that host through their web browsers.</p>
<p>Upload a file from one device, let the host store it, and make it available in the shared file list for other connected devices to download.</p>

<h3>🔌 How it works</h3>
<ol>
  <li>Start the GoConnector server on the host computer.</li>
  <li>Connect the host and client devices to the same local network.</li>
  <li>Open the host address in a browser on each device.</li>
  <li>Upload files through the web interface.</li>
  <li>Download shared files from another connected device.</li>
</ol>
<pre><code>Device A ──┐                 ┌── Device B
 Browser  ─┼── Local LAN ────┼── Browser
           │                 │
           └── GoConnector ──┘
                Go server
             Shared file space</code></pre>

<h3>✨ Features</h3>
<ul>
  <li>Browser-based file upload and download.</li>
  <li>Shared file list hosted by the Go server.</li>
  <li>Device presence information.</li>
  <li>File selection and drag-and-drop support.</li>
  <li>Glassmorphism-inspired interface.</li>
  <li>Multiple color themes and a bilingual interface (when the bilingual frontend is used).</li>
</ul>

<h3>🧰 Requirements</h3>
<p><strong>Host computer</strong></p>
<ul>
  <li>Windows, Linux, or macOS.</li>
  <li>A Go installation compatible with the version declared in <code>go.mod</code>.</li>
  <li>Permission to run the server and allow connections on its configured port (currently expected to be <code>8080</code>).</li>
</ul>
<p><strong>Client devices</strong></p>
<ul>
  <li>A modern web browser.</li>
  <li>Access to the same local network as the host.</li>
  <li>No Go installation is needed just to use the browser interface.</li>
</ul>

<h3>🛠️ Installing Go on Windows</h3>
<p>The file <code>go1.27.0.windows-amd64.msi</code> is the <strong>Go language installer</strong>, not a GoConnector installer.</p>
<ul>
  <li><code>go1.27.0</code>: the Go release version packaged in the installer.</li>
  <li><code>windows</code>: the target operating system.</li>
  <li><code>amd64</code>: 64-bit x86 architecture (used by most Intel- and AMD-based PCs).</li>
  <li><code>.msi</code>: a Windows Installer package.</li>
</ul>
<p>Install Go on the computer that builds or runs the GoConnector server from source. You do not need to install Go on every client device.</p>
<ol>
  <li>Download the Windows installer that matches your CPU architecture from <a href="https://go.dev/dl/">the official Go downloads page</a>.</li>
  <li>Open the <code>.msi</code> file and follow the installer steps.</li>
  <li>Close and reopen Command Prompt or PowerShell.</li>
  <li>Verify the installation:</li>
</ol>
<pre><code>go version</code></pre>
<p>Use a Go version compatible with this repository's <code>go.mod</code>. The version shown in the installer filename is an example of a specific release; it is not a permanent requirement.</p>

<h3>🔄 Updating Go</h3>
<p>Go does not update itself as part of this project. When you need a newer toolchain, first check the Go version required by <code>go.mod</code>, then download the matching Windows MSI from <a href="https://go.dev/dl/">the official downloads page</a>. Run the installer and follow its prompts. If you need to remove the previous installation first, use Windows Settings or Control Panel to uninstall <strong>Go Programming Language</strong>, then install the new MSI. Reopen your terminal and verify the result with <code>go version</code>.</p>

<h3>🚀 Run from source</h3>
<ol>
  <li>Clone this repository:</li>
</ol>
<pre><code>git clone https://github.com/&lt;your-username&gt;/&lt;your-repository&gt;.git
cd GoConnector</code></pre>
<ol start="2">
  <li>Download the module dependencies:</li>
</ol>
<pre><code>go mod download</code></pre>
<ol start="3">
  <li>Start the server from the directory containing <code>go.mod</code> and <code>main.go</code>:</li>
</ol>
<pre><code>go run .</code></pre>
<p>On Windows, <code>start-goconnector.bat</code> may be used as a double-click startup shortcut when its commands are configured for your environment. Keep the console window open while the server is running.</p>

<h3>🌐 Connect another device</h3>
<ol>
  <li>On Windows, run <code>ipconfig</code> on the host and find the IPv4 address of the active network adapter.</li>
  <li>On the other device, open the following address in a browser:</li>
</ol>
<pre><code>http://&lt;HOST-LAN-IP&gt;:8080</code></pre>
<p>For example: <code>http://192.168.1.20:8080</code>. The host must remain on and the firewall must allow the connection on the local network.</p>

<h3>🗂️ Project structure</h3>
<pre><code>GoConnector/
├── backend/
│   ├── receiver.go
│   ├── sender.go
│   └── server.go
├── frontend/
│   ├── index.html
│   ├── style.css
│   └── script.js
├── Downloads/
├── main.go
├── go.mod
├── .gitignore
├── start-goconnector.bat
├── README.md
└── README-fa.md</code></pre>

<h3>🔗 Frontend API contract</h3>
<table>
  <tr><th>Method</th><th>Route</th><th>Purpose</th></tr>
  <tr><td><code>POST</code></td><td><code>/api/presence</code></td><td>Register or refresh a device</td></tr>
  <tr><td><code>GET</code></td><td><code>/api/presence</code></td><td>List connected devices</td></tr>
  <tr><td><code>GET</code></td><td><code>/api/files</code></td><td>List shared files</td></tr>
  <tr><td><code>POST</code></td><td><code>/api/send</code></td><td>Upload files</td></tr>
  <tr><td><code>GET</code></td><td><code>/api/download?id=...</code></td><td>Download a file</td></tr>
</table>
<p>Keep the frontend and backend route names and response formats in sync when making changes.</p>

<h3>🔐 Security</h3>
<ul>
  <li>Use GoConnector only on networks you trust.</li>
  <li>Do not expose the server directly to the public internet without authentication, HTTPS, and appropriate security controls.</li>
  <li>Review <code>Downloads/</code> before publishing. Do not commit private or test-transfer files.</li>
  <li>Check <code>.gitignore</code> before pushing the repository.</li>
</ul>

<h3>🧭 Project scope</h3>
<p>This repository describes the current Go server + browser frontend. Native Windows desktop and Android applications are future possibilities, not features of this current version.</p>

<h3>📄 License</h3>
<p>No license is declared yet. Add a <code>LICENSE</code> file before granting others permission to reuse, modify, or distribute the project.</p>

</td>
<td width="50%" valign="top" dir="rtl">

<h2 id="persian">🇮🇷 فارسی</h2>

<h3>📦 درباره پروژه</h3>
<p><strong>GoConnector</strong> یک پروژه سبک برای اشتراک‌گذاری فایل بین دستگاه‌هایی است که به یک شبکه وای‌فای یا شبکه محلی (LAN) متصل هستند. سرور Go روی یک کامپیوتر اجرا می‌شود و یک رابط تحت وب در اختیار دستگاه‌های دیگر قرار می‌دهد تا از طریق مرورگر به آن متصل شوند.</p>
<p>از یک دستگاه فایل را بارگذاری کن، سرور آن را ذخیره می‌کند و فایل در فضای مشترک قرار می‌گیرد تا دستگاه‌های دیگر بتوانند آن را دریافت کنند.</p>

<h3>🔌 نحوه کار</h3>
<ol>
  <li>سرور GoConnector را روی کامپیوتر میزبان اجرا کن.</li>
  <li>کامپیوتر میزبان و دستگاه‌های دیگر را به یک شبکه محلی متصل کن.</li>
  <li>آدرس میزبان را در مرورگر هر دستگاه باز کن.</li>
  <li>از طریق رابط وب فایل‌ها را ارسال کن.</li>
  <li>دستگاه‌های دیگر فایل‌های به‌اشتراک‌گذاشته‌شده را دانلود کنند.</li>
</ol>
<pre><code>دستگاه اول ──┐                 ┌── دستگاه دوم
 مرورگر     ─┼── شبکه محلی ────┼── مرورگر
             │                 │
             └── GoConnector ──┘
                  سرور Go
                فضای فایل مشترک</code></pre>

<h3>✨ امکانات</h3>
<ul>
  <li>بارگذاری و دانلود فایل از طریق مرورگر.</li>
  <li>فهرست فایل‌های مشترک روی سرور Go.</li>
  <li>نمایش وضعیت حضور دستگاه‌ها.</li>
  <li>انتخاب فایل و پشتیبانی از کشیدن و رها کردن.</li>
  <li>رابط کاربری با سبک گلس‌مورفیسم (Glassmorphism).</li>
  <li>چند تم رنگی و رابط دوزبانه در نسخه فرانت‌اند دوزبانه.</li>
</ul>

<h3>🧰 پیش‌نیازها</h3>
<p><strong>کامپیوتر میزبان</strong></p>
<ul>
  <li>ویندوز، لینوکس یا macOS.</li>
  <li>نسخه‌ای از Go که با نسخه اعلام‌شده در فایل <code>go.mod</code> سازگار باشد.</li>
  <li>اجازه اجرای سرور و دریافت اتصال روی پورت تنظیم‌شده (در وضعیت فعلی، پورت مورد انتظار <code>8080</code> است).</li>
</ul>
<p><strong>دستگاه‌های متصل‌شونده</strong></p>
<ul>
  <li>یک مرورگر به‌روز.</li>
  <li>اتصال به همان شبکه محلی کامپیوتر میزبان.</li>
  <li>برای استفاده از رابط مرورگر، نیازی به نصب Go روی دستگاه کلاینت نیست.</li>
</ul>

<h3>🛠️ نصب Go در ویندوز</h3>
<p>فایل <code>go1.27.0.windows-amd64.msi</code> نصب‌کننده زبان برنامه‌نویسی <strong>Go</strong> است؛ این فایل نصب‌کننده خود GoConnector نیست.</p>
<ul>
  <li><code>go1.27.0</code>: شماره نسخه Go داخل نصب‌کننده.</li>
  <li><code>windows</code>: سیستم‌عامل مقصد، یعنی ویندوز.</li>
  <li><code>amd64</code>: معماری ۶۴ بیتی x86 که در بیشتر کامپیوترهای دارای پردازنده Intel و AMD استفاده می‌شود.</li>
  <li><code>.msi</code>: فرمت بسته نصب ویندوز.</li>
</ul>
<p>Go را روی کامپیوتری نصب کن که قرار است کد پروژه را کامپایل کند یا سرور GoConnector را از روی سورس اجرا کند. روی دستگاه‌هایی که فقط با مرورگر وصل می‌شوند، نصب Go لازم نیست.</p>
<ol>
  <li>از <a href="https://go.dev/dl/">صفحه رسمی دانلود Go</a> نسخه متناسب با معماری کامپیوترت را دریافت کن.</li>
  <li>فایل <code>.msi</code> را اجرا کن و مراحل نصب را انجام بده.</li>
  <li>پنجره‌های Command Prompt یا PowerShell را ببند و دوباره باز کن.</li>
  <li>برای بررسی نصب، دستور زیر را اجرا کن:</li>
</ol>
<pre><code>go version</code></pre>
<p>نسخه Go باید با فایل <code>go.mod</code> همین مخزن سازگار باشد. شماره نسخه‌ای که در نام فایل نصب‌کننده می‌بینی فقط مربوط به همان انتشار است و الزام دائمی پروژه نیست.</p>

<h3>🔄 به‌روزرسانی Go</h3>
<p>Go به‌صورت خودکار و از طریق خود پروژه به‌روزرسانی نمی‌شود. برای نصب نسخه جدید، ابتدا نسخه موردنیاز پروژه را در فایل <code>go.mod</code> بررسی کن و سپس فایل MSI متناسب با ویندوز و معماری کامپیوترت را از <a href="https://go.dev/dl/">صفحه رسمی دانلود Go</a> دریافت کن. نصب‌کننده را اجرا و مراحل آن را دنبال کن. اگر لازم بود نسخه قبلی را ابتدا حذف کنی، از Windows Settings یا Control Panel برنامه <strong>Go Programming Language</strong> را Uninstall کن و بعد نسخه جدید را نصب کن. در پایان ترمینال را دوباره باز کن و با دستور <code>go version</code> نسخه نصب‌شده را بررسی کن.</p>

<h3>🚀 اجرای پروژه از روی سورس</h3>
<ol>
  <li>مخزن را دریافت کن:</li>
</ol>
<pre><code>git clone https://github.com/&lt;your-username&gt;/&lt;your-repository&gt;.git
cd GoConnector</code></pre>
<ol start="2">
  <li>وابستگی‌های ماژول را دریافت کن:</li>
</ol>
<pre><code>go mod download</code></pre>
<ol start="3">
  <li>از پوشه‌ای که فایل‌های <code>go.mod</code> و <code>main.go</code> در آن هستند، سرور را اجرا کن:</li>
</ol>
<pre><code>go run .</code></pre>
<p>در ویندوز، اگر فایل <code>start-goconnector.bat</code> برای سیستم تو درست تنظیم شده باشد، می‌توانی به‌جای واردکردن دستورها، روی آن دوبار کلیک کنی. هنگام اجرای سرور، پنجره کنسول را نبند.</p>

<h3>🌐 اتصال دستگاه دیگر</h3>
<ol>
  <li>در کامپیوتر میزبان ویندوز، دستور <code>ipconfig</code> را اجرا کن و آدرس IPv4 کارت شبکه فعال را پیدا کن.</li>
  <li>در مرورگر دستگاه دوم، این آدرس را باز کن:</li>
</ol>
<pre><code>http://&lt;HOST-LAN-IP&gt;:8080</code></pre>
<p>برای نمونه: <code>http://192.168.1.20:8080</code>. کامپیوتر میزبان باید روشن بماند و فایروال اجازه اتصال در شبکه محلی را بدهد.</p>

<h3>🗂️ ساختار پروژه</h3>
<pre><code>GoConnector/
├── backend/
│   ├── receiver.go
│   ├── sender.go
│   └── server.go
├── frontend/
│   ├── index.html
│   ├── style.css
│   └── script.js
├── Downloads/
├── main.go
├── go.mod
├── .gitignore
├── start-goconnector.bat
├── README.md
└── README-fa.md</code></pre>

<h3>🔗 مسیرهای API فرانت‌اند</h3>
<table>
  <tr><th>روش</th><th>مسیر</th><th>کاربرد</th></tr>
  <tr><td><code>POST</code></td><td><code>/api/presence</code></td><td>ثبت یا به‌روزرسانی حضور دستگاه</td></tr>
  <tr><td><code>GET</code></td><td><code>/api/presence</code></td><td>دریافت فهرست دستگاه‌ها</td></tr>
  <tr><td><code>GET</code></td><td><code>/api/files</code></td><td>دریافت فهرست فایل‌ها</td></tr>
  <tr><td><code>POST</code></td><td><code>/api/send</code></td><td>بارگذاری فایل</td></tr>
  <tr><td><code>GET</code></td><td><code>/api/download?id=...</code></td><td>دانلود فایل</td></tr>
</table>
<p>هنگام تغییر پروژه، نام مسیرها و قالب پاسخ‌های بک‌اند و فرانت‌اند باید با یکدیگر هماهنگ بمانند.</p>

<h3>🔐 نکات امنیتی</h3>
<ul>
  <li>از GoConnector فقط در شبکه‌هایی استفاده کن که به آن‌ها اعتماد داری.</li>
  <li>بدون احراز هویت، HTTPS و کنترل‌های امنیتی مناسب، سرور را مستقیماً در اینترنت عمومی قرار نده.</li>
  <li>قبل از انتشار، پوشه <code>Downloads/</code> را بررسی کن و فایل‌های شخصی یا آزمایشی را وارد Git نکن.</li>
  <li>پیش از Push کردن مخزن، فایل <code>.gitignore</code> را بررسی کن.</li>
</ul>

<h3>🧭 محدوده نسخه فعلی</h3>
<p>این مخزن نسخه فعلی مبتنی بر سرور Go و فرانت‌اند مرورگری را معرفی می‌کند. نسخه بومی ویندوز و اندروید از ایده‌های آینده هستند و در نسخه فعلی به‌عنوان قابلیت آماده ارائه نمی‌شوند.</p>

<h3>📄 مجوز استفاده</h3>
<p>در حال حاضر مجوزی برای پروژه اعلام نشده است. پیش از اجازه استفاده مجدد، تغییر یا انتشار پروژه توسط دیگران، یک فایل <code>LICENSE</code> اضافه کن.</p>

</td>
</tr>
</table>

---

<div align="center">
  <strong>GoConnector</strong><br>
  Made for simple file sharing on your local network. · ساخته‌شده برای اشتراک‌گذاری ساده فایل در شبکه محلی.
</div>
