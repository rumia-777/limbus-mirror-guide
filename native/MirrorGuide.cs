using System;

using System.Drawing;
using System.IO;
using System.Reflection;
using System.Runtime.InteropServices;

using System.Threading.Tasks;
using System.Web.Script.Serialization;
using System.Windows.Forms;
using Microsoft.Web.WebView2.Core;
using Microsoft.Web.WebView2.WinForms;

[assembly: AssemblyTitle("镜牢手册")]
[assembly: AssemblyProduct("镜牢手册")]
[assembly: AssemblyVersion("1.0.0.0")]

internal static class Program
{
    [STAThread]
    static int Main(string[] args)
    {
        bool verify = args.Length > 0 && args[0] == "--verify";
        string output = verify ? Path.GetFullPath(args.Length > 1 ? args[1] : "verify") : null;
        string testFolder = "MirrorGuide-" + Guid.NewGuid().ToString("N");
        string profile = verify ? Path.Combine(Path.GetTempPath(), testFolder) :
            Path.Combine(Environment.GetFolderPath(Environment.SpecialFolder.LocalApplicationData), "MirrorGuide", "WebView2");
        try {
            if (verify) Directory.CreateDirectory(output);
            Application.EnableVisualStyles();
            Application.SetCompatibleTextRenderingDefault(false);
            using (var window = new GuideWindow(profile, output)) {
                Application.Run(window);
                return window.ExitCode;
            }
        }
        catch (Exception e) {
            if (verify) File.WriteAllText(Path.Combine(output, "error.txt"), e.ToString());
            else MessageBox.Show(e.Message, "镜牢手册", MessageBoxButtons.OK, MessageBoxIcon.Error);
            return 2;
        }
        finally {
            // The test browser can take a moment to release its new, isolated user data directory.
            if (verify && Path.GetFileName(profile) == testFolder &&
                String.Equals(Path.GetFullPath(profile), Path.GetFullPath(Path.Combine(Path.GetTempPath(), testFolder)), StringComparison.OrdinalIgnoreCase)) {
                for (int i = 0; i < 30 && Directory.Exists(profile); ++i) {
                    try { Directory.Delete(profile, true); }
                    catch (IOException) { System.Threading.Thread.Sleep(120); }
                    catch (UnauthorizedAccessException) { System.Threading.Thread.Sleep(120); }
                }
            }
        }
    }
}

internal sealed class GuideWindow : Form
{
    const string Home = "https://mirror-guide.invalid/index.html";
    readonly WebView2 view = new WebView2();
    readonly string profile;
    readonly string output;
    readonly Timer timeout = new Timer();
    readonly JavaScriptSerializer json = new JavaScriptSerializer();
    readonly string html = Path.Combine(AppDomain.CurrentDomain.BaseDirectory, "镜牢手册.html");
    int dpi = 96;
    bool compact;
    bool restoredMaximized;
    Rectangle normal;
    bool done;
    readonly TaskCompletionSource<bool> browserExited = new TaskCompletionSource<bool>();
    bool Verify { get { return output != null; } }
    public int ExitCode { get; private set; }

    [StructLayout(LayoutKind.Sequential)]
    struct NativeRect { public int left, top, right, bottom; }
    [DllImport("user32.dll")] static extern uint GetDpiForWindow(IntPtr hWnd);
    [DllImport("dwmapi.dll")] static extern int DwmSetWindowAttribute(IntPtr hwnd, int attr, ref int value, int length);

    public GuideWindow(string userData, string outputFolder)
    {
        profile = userData;
        output = outputFolder;
        ExitCode = Verify ? 1 : 0;
        Text = "镜牢手册 · 西西弗之镜";
        Icon = Icon.ExtractAssociatedIcon(Application.ExecutablePath);
        BackColor = Color.FromArgb(17, 19, 24);
        AutoScaleMode = AutoScaleMode.None;
        ShowInTaskbar = !Verify;
        StartPosition = FormStartPosition.Manual;
        var area = Screen.FromPoint(Cursor.Position).WorkingArea;
        Location = Verify ? new Point(SystemInformation.VirtualScreen.Left - 8000, area.Top) : area.Location;
        view.DefaultBackgroundColor = BackColor;
        view.Dock = DockStyle.Fill;
        Controls.Add(view);
        Shown += LoadPage;
        timeout.Interval = 45000;
        timeout.Tick += delegate { Fail(new TimeoutException("页面验收超时。")); };
    }

    protected override bool ShowWithoutActivation { get { return Verify; } }

    protected override void OnLoad(EventArgs e)
    {
        base.OnLoad(e);
        try { dpi = Math.Max(96, (int)GetDpiForWindow(Handle)); }
        catch (EntryPointNotFoundException) { using (var g = CreateGraphics()) dpi = (int)g.DpiX; }
        int dark = 1;
        if (DwmSetWindowAttribute(Handle, 20, ref dark, 4) != 0)
            DwmSetWindowAttribute(Handle, 19, ref dark, 4);
        var area = Screen.FromHandle(Handle).WorkingArea;
        SetMinimum(area);
        int width = Math.Max(MinimumSize.Width, Math.Min(Pixels(1380), area.Width - Pixels(24)));
        int height = Math.Max(MinimumSize.Height, Math.Min(Pixels(880), area.Height - Pixels(24)));
        Size = new Size(width, height);
        if (!Verify) Location = new Point(area.Left + (area.Width - width) / 2, area.Top + (area.Height - height) / 2);
        else Location = new Point(SystemInformation.VirtualScreen.Left - width - 256, area.Top);
    }

    int Pixels(int value) { return (int)Math.Round(value * dpi / 96.0); }

    void SetMinimum(Rectangle area)
    {
        MinimumSize = new Size(Math.Min(Pixels(420), area.Width), Math.Min(Pixels(580), area.Height));
    }

    protected override void WndProc(ref Message m)
    {
        if (m.Msg == 0x02e0 && m.LParam != IntPtr.Zero) { // WM_DPICHANGED
            var r = (NativeRect)Marshal.PtrToStructure(m.LParam, typeof(NativeRect));
            dpi = (int)(m.WParam.ToInt64() & 0xffff);
            var target = Rectangle.FromLTRB(r.left, r.top, r.right, r.bottom);
            base.WndProc(ref m);
            SetMinimum(Screen.FromRectangle(target).WorkingArea);
            if (WindowState == FormWindowState.Normal) Bounds = target;
            return;
        }
        base.WndProc(ref m);
    }

    void ToggleCompact()
    {
        if (!compact) {
            restoredMaximized = WindowState == FormWindowState.Maximized;
            normal = restoredMaximized ? RestoreBounds : Bounds;
            var prior = Bounds;
            WindowState = FormWindowState.Normal;
            int width = Math.Min(Pixels(500), Screen.FromRectangle(prior).WorkingArea.Width);
            if (restoredMaximized) prior = Screen.FromRectangle(prior).WorkingArea;
            Bounds = new Rectangle(prior.Right - width, prior.Top, width, prior.Height);
        } else {
            WindowState = FormWindowState.Normal;
            if (!Verify) {
                var area = Screen.FromRectangle(normal).WorkingArea;
                normal.Width = Math.Min(normal.Width, area.Width);
                normal.Height = Math.Min(normal.Height, area.Height);
                normal.X = Math.Max(area.Left, Math.Min(normal.X, area.Right - normal.Width));
                normal.Y = Math.Max(area.Top, Math.Min(normal.Y, area.Bottom - normal.Height));
            }
            Bounds = normal;
            if (restoredMaximized) WindowState = FormWindowState.Maximized;
        }
        compact = !compact;
    }

    void SendState()
    {
        view.CoreWebView2.PostWebMessageAsJson(json.Serialize(new { pinned = TopMost, compact = compact }));
    }

    void Receive(object sender, CoreWebView2WebMessageReceivedEventArgs e)
    {
        if (!IsHome(e.Source)) return;
        switch (e.WebMessageAsJson) {
            case "\"pin\"": TopMost = !TopMost; break;
            case "\"compact\"": ToggleCompact(); break;
            default: return;
        }
        SendState();
    }

    static bool IsHome(string url)
    {
        Uri uri;
        return Uri.TryCreate(url, UriKind.Absolute, out uri) && uri.GetLeftPart(UriPartial.Path) == Home && uri.Query == "";
    }

    async void LoadPage(object sender, EventArgs args)
    {
        try {
            if (Verify) timeout.Start();
            if (!File.Exists(html)) throw new FileNotFoundException("请把镜牢手册.html 与镜牢手册.exe 放在同一文件夹内。");
            var options = new CoreWebView2EnvironmentOptions();
            options.AdditionalBrowserArguments = "--disable-background-networking --dns-prefetch-disable";
            var env = await CoreWebView2Environment.CreateAsync(null, profile, options);
            if (IsDisposed || Disposing) return;
            if (Verify) env.BrowserProcessExited += delegate { browserExited.TrySetResult(true); };
            await view.EnsureCoreWebView2Async(env);
            if (IsDisposed || Disposing) return;
            var web = view.CoreWebView2;
            var settings = web.Settings;
            settings.IsStatusBarEnabled = false;
            settings.AreDevToolsEnabled = false;
            settings.AreHostObjectsAllowed = false;
            settings.AreDefaultContextMenusEnabled = false;
            settings.IsGeneralAutofillEnabled = false;
            settings.IsPasswordAutosaveEnabled = false;
            settings.IsSwipeNavigationEnabled = false;
            settings.IsZoomControlEnabled = true;
            settings.IsWebMessageEnabled = true;
            web.NavigationStarting += delegate(object s, CoreWebView2NavigationStartingEventArgs e) {
                if (!IsHome(e.Uri)) e.Cancel = true;
            };
            web.FrameNavigationStarting += delegate(object s, CoreWebView2NavigationStartingEventArgs e) { e.Cancel = true; };
            web.NewWindowRequested += delegate(object s, CoreWebView2NewWindowRequestedEventArgs e) { e.Handled = true; };
            web.PermissionRequested += delegate(object s, CoreWebView2PermissionRequestedEventArgs e) {
                bool allow = e.PermissionKind == CoreWebView2PermissionKind.ClipboardRead &&
                    e.IsUserInitiated && IsHome(web.Source) && !Verify;
                e.State = allow ? CoreWebView2PermissionState.Allow : CoreWebView2PermissionState.Deny;
                e.SavesInProfile = false;
            };
            web.DownloadStarting += delegate(object s, CoreWebView2DownloadStartingEventArgs e) { e.Cancel = true; };

            // Only the self-contained document is served. No server or folder mapping is required.
            web.AddWebResourceRequestedFilter("*", CoreWebView2WebResourceContext.All, CoreWebView2WebResourceRequestSourceKinds.All);
            web.WebResourceRequested += delegate(object s, CoreWebView2WebResourceRequestedEventArgs e) {
                if (IsHome(e.Request.Uri) && e.ResourceContext == CoreWebView2WebResourceContext.Document && e.Request.Method == "GET") {
                    try {
                        var stream = new MemoryStream(File.ReadAllBytes(html), false);
                        e.Response = env.CreateWebResourceResponse(stream, 200, "OK",
                            "Content-Type: text/html; charset=utf-8\r\nCache-Control: no-store\r\n" +
                            "Content-Security-Policy: default-src 'none'; script-src 'unsafe-inline'; style-src 'unsafe-inline'; " +
                            "img-src data: blob:; connect-src 'none'; base-uri 'none'; object-src 'none'; form-action 'none'; frame-src 'none'");
                    }
                    catch (IOException ex) { e.Response = env.CreateWebResourceResponse(null, 404, "Missing document", ""); Fail(ex); }
                } else if (!e.Request.Uri.StartsWith("data:", StringComparison.OrdinalIgnoreCase) &&
                           !e.Request.Uri.StartsWith("blob:", StringComparison.OrdinalIgnoreCase)) {
                    e.Response = env.CreateWebResourceResponse(null, 403, "Offline", "Cache-Control: no-store");
                }
            };
            web.WebMessageReceived += Receive;
            if (Verify) await web.AddScriptToExecuteOnDocumentCreatedAsync(@"
                window.__guideQA = {states:[], errors:[]};
                window.chrome.webview.addEventListener('message', e => __guideQA.states.push(e.data));
                addEventListener('error', e => __guideQA.errors.push(String(e.message)));
                addEventListener('unhandledrejection', e => __guideQA.errors.push(String(e.reason)));
            ");
            web.NavigationCompleted += Loaded;
            web.Navigate(Home);
        }
        catch (Exception ex) { Fail(ex); }
    }

    async void Loaded(object sender, CoreWebView2NavigationCompletedEventArgs e)
    {
        if (done || IsDisposed || Disposing) return;
        try {
            if (!e.IsSuccess) {
                if (e.WebErrorStatus != CoreWebView2WebErrorStatus.OperationCanceled)
                    Fail(new Exception("页面未能载入，错误为 " + e.WebErrorStatus));
                return;
            }
            SendState();
            if (Verify) await VerifyPage();
            else view.Focus();
        }
        catch (Exception ex) { Fail(ex); }
    }

    async Task<object> Snapshot(string name)
    {
        await Task.Delay(500);
        var web = view.CoreWebView2;
        string info = await web.ExecuteScriptAsync(@"(() => ({
          title:document.title, state:document.readyState, width:innerWidth, height:innerHeight,
          scale:devicePixelRatio, pageWidth:document.documentElement.scrollWidth,
          text:document.body.innerText.slice(0,1200), controls:document.querySelectorAll('button').length,
          results:document.querySelectorAll('#list > *').length,
          images:document.images.length, loadedImages:[...document.images].filter(i=>i.naturalWidth>0).length,
          matchInput:!!document.querySelector('input[type=file]'), qa:window.__guideQA
        }))()");
        using (var file = File.Create(Path.Combine(output, name + ".png"))) {
            await web.CapturePreviewAsync(CoreWebView2CapturePreviewImageFormat.Png, file);
        }
        return json.DeserializeObject(info);
    }

    async Task WaitForState(int count, bool pin, bool narrow)
    {
        string script = "(function(){let s=window.__guideQA.states,x=s[s.length-1]; return s.length>=" + count +
                        " && x.pinned===" + json.Serialize(pin) + " && x.compact===" + json.Serialize(narrow) + ";})()";
        for (int n = 0; n < 80; n++) {
            if (await view.CoreWebView2.ExecuteScriptAsync(script) == "true") return;
            await Task.Delay(50);
        }
        throw new Exception("窗口状态同步失败，步骤 " + count);
    }

    async Task VerifyPage()
    {
        var web = view.CoreWebView2;
        await WaitForState(1, false, false);
        var original = Bounds;
        object large = await Snapshot("normal");
        await web.ExecuteScriptAsync("window.chrome.webview.postMessage('pin')");
        await WaitForState(2, true, false);
        await web.ExecuteScriptAsync("window.chrome.webview.postMessage('compact')");
        await WaitForState(3, true, true);
        object small = await Snapshot("compact");
        bool narrow = Width == Pixels(500);
        await web.ExecuteScriptAsync("window.chrome.webview.postMessage('compact')");
        await WaitForState(4, true, false);
        await web.ExecuteScriptAsync("window.chrome.webview.postMessage('pin')");
        await WaitForState(5, false, false);
        var qa = json.DeserializeObject(await web.ExecuteScriptAsync("window.__guideQA"));
        bool valid = await web.ExecuteScriptAsync(
            "document.readyState==='complete' && document.body.innerText.trim().length>0 && window.__guideQA.errors.length===0") == "true";
        bool restored = original == Bounds && !compact && !TopMost;
        bool offscreen = !SystemInformation.VirtualScreen.IntersectsWith(Bounds);
        bool passed = valid && narrow && restored && offscreen;
        File.WriteAllText(Path.Combine(output, "verify.json"), json.Serialize(
            new { passed, normal = large, compact = small, bridge = qa, restored, offscreen, narrow, dpi, runtime = web.Environment.BrowserVersionString }));
        done = true;
        timeout.Stop();
        ExitCode = passed ? 0 : 1;
        view.Dispose();
        await Task.WhenAny(browserExited.Task, Task.Delay(6000));
        if (!IsDisposed) Close();
    }

    void Fail(Exception ex)
    {
        if (done || IsDisposed || Disposing) return;
        done = true;
        timeout.Stop();
        ExitCode = 1;
        if (Verify) File.WriteAllText(Path.Combine(output, "verify.json"), json.Serialize(new { passed = false, error = ex.ToString() }));
        else MessageBox.Show(this, "请检查同目录的镜牢手册.html 和 WebView2 组件。\n\n" + ex.Message,
            Text, MessageBoxButtons.OK, MessageBoxIcon.Error);
        Close();
    }

    protected override void Dispose(bool disposing)
    {
        if (disposing) timeout.Dispose();
        base.Dispose(disposing);
    }
}
