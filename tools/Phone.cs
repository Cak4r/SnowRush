// A game-only, opt-in LAN link for Windows. No filesystem routes, account or public tunnel.
using System;
using System.Collections.Generic;
using System.Drawing;
using System.Drawing.Imaging;
using System.IO;
using System.Net;
using System.Net.NetworkInformation;
using System.Net.Sockets;
using System.Reflection;
using System.Text;
using System.Threading;
using System.Windows.Forms;

internal sealed class MobileGame : Form {
    private readonly ComboBox adapters=new ComboBox();
    private readonly PictureBox qr=new PictureBox();
    private readonly Label hint=new Label();
    private readonly Button start=new Button();
    private readonly TextBox address=new TextBox();
    private readonly List<IPAddress> ips=new List<IPAddress>();
    private TcpListener server;
    private static readonly byte[] game=Resource("game");
    private static readonly byte[] table=Resource("qrs");
    private static byte[] Resource(string name){
        using(Stream s=Assembly.GetExecutingAssembly().GetManifestResourceStream(name))
        using(MemoryStream ms=new MemoryStream()){s.CopyTo(ms);return ms.ToArray();}
    }
    private static bool IsPrivate(IPAddress addr){
        if(addr.AddressFamily!=AddressFamily.InterNetwork)return false;
        byte[] b=addr.GetAddressBytes();
        return b[0]==10||(b[0]==192&&b[1]==168)||(b[0]==172&&b[1]>=16&&b[1]<=31);
    }
    private static Bitmap Code(string url){
        if(url.Length!=44)throw new ArgumentException("Unexpected length");
        const int N=37;
        byte[] grid=new byte[N*N];Buffer.BlockCopy(table,0,grid,0,grid.Length);
        int i=grid.Length;
        foreach(char c in url)for(int bit=0;bit<7;bit++){
            int flag=(c>>bit)&1;
            for(;;){
                int at=table[i]|(table[i+1]<<8);i+=2;if(at==65535)break;
                grid[at]^=(byte)flag;
            }
        }
        Bitmap b=new Bitmap(296,296);
        using(Graphics g=Graphics.FromImage(b)){
            g.Clear(Color.White);using(SolidBrush brush=new SolidBrush(Color.FromArgb(8,38,70))){
                for(int y=0;y<N;y++)for(int x=0;x<N;x++)if(grid[y*N+x]==1)g.FillRectangle(brush,8*x,8*y,8,8);
            }
        }
        return b;
    }
    private static string Route(IPAddress ip,int port){
        string prefix="http://"+ip+":"+port+"/";
        return prefix+Guid.NewGuid().ToString("N").Substring(0,44-prefix.Length);
    }
    private static void Serve(TcpClient c,Uri uri){
        using(c)try{
            c.ReceiveTimeout=2500;c.SendTimeout=15000;
            IPAddress remote=((IPEndPoint)c.Client.RemoteEndPoint).Address;
            if(!IsPrivate(remote)&&!IPAddress.IsLoopback(remote))return;
            NetworkStream stream=c.GetStream();byte[] buffer=new byte[8192];int n=0;
            string head="";
            while(n<buffer.Length){
                int count=stream.Read(buffer,n,buffer.Length-n);if(count<=0)return;
                n+=count;head=Encoding.ASCII.GetString(buffer,0,n);
                if(head.IndexOf("\r\n\r\n",StringComparison.Ordinal)>=0)break;
            }
            bool get=head.StartsWith("GET "+uri.AbsolutePath+" HTTP/1.",StringComparison.Ordinal);
            bool peek=head.StartsWith("HEAD "+uri.AbsolutePath+" HTTP/1.",StringComparison.Ordinal);
            bool ok=(get||peek)&&head.IndexOf("\r\nHost: "+uri.Authority+"\r\n",StringComparison.OrdinalIgnoreCase)>=0;
            string status=ok?"200 OK":"404 Not Found";
            string h="HTTP/1.1 "+status+"\r\nContent-Type: text/html; charset=utf-8\r\nCache-Control: no-store\r\nReferrer-Policy: no-referrer\r\nX-Content-Type-Options: nosniff\r\nConnection: close\r\nContent-Length: "+(ok?game.Length:0)+"\r\n\r\n";
            byte[] bytes=Encoding.ASCII.GetBytes(h);stream.Write(bytes,0,bytes.Length);
            if(ok&&get)stream.Write(game,0,game.Length);
        }catch(IOException){}catch(SocketException){}catch(ObjectDisposedException){}
    }
    private static void Listen(TcpListener listener,Uri uri){
        Thread thread=new Thread(delegate(){
            try{while(true){
                TcpClient client=listener.AcceptTcpClient();
                ThreadPool.QueueUserWorkItem(delegate{Serve(client,uri);});
            }}catch(SocketException){}catch(ObjectDisposedException){}catch(InvalidOperationException){}
        });
        thread.IsBackground=true;thread.Start();
    }
    private Label LabelAt(string text,int y,int h,float size,bool bold){
        Label l=new Label();l.Text=text;l.SetBounds(14,y,432,h);l.TextAlign=ContentAlignment.MiddleCenter;
        l.Font=new Font("Microsoft YaHei UI",size,bold?FontStyle.Bold:FontStyle.Regular);Controls.Add(l);return l;
    }
    private void Stop(){
        if(server!=null){server.Stop();server=null;}
        adapters.Enabled=true;address.Text="";qr.Image=null;qr.Visible=false;start.Text="开启扫码";
        hint.Text=ips.Count>0?"手机和电脑请连接到同一 Wi-Fi\r\n只会共享游戏页面，关闭本窗口即停止":"未检测到局域网。连接 Wi-Fi 后请重新打开。";
    }
    private void Toggle(){
        if(server!=null){Stop();return;}
        if(adapters.SelectedIndex<0)return;
        try{
            IPAddress ip=ips[adapters.SelectedIndex];
            try{server=new TcpListener(ip,47861);server.Start(6);}
            catch(SocketException){server.Stop();server=new TcpListener(ip,0);server.Start(6);}
            string url=Route(ip,((IPEndPoint)server.LocalEndpoint).Port);
            Listen(server,new Uri(url));adapters.Enabled=false;qr.Image=Code(url);qr.Visible=true;address.Text=url;
            hint.Text="用手机相机扫码，再用 Safari 或 Chrome 打开\r\n游戏加载完成后即可停止共享";
            start.Text="停止共享";
        }catch(Exception){Stop();hint.Text="无法启动。请检查所选的网络连接。";}
    }
    MobileGame(){
        Text="雪线狂飙   ·   手机扫码玩";ClientSize=new Size(460,614);AutoScaleMode=AutoScaleMode.Dpi;
        ForeColor=Color.FromArgb(11,46,83);BackColor=Color.FromArgb(225,246,255);
        FormBorderStyle=FormBorderStyle.FixedDialog;MaximizeBox=false;StartPosition=FormStartPosition.CenterScreen;
        LabelAt("雪线狂飙    /    SNOW RUSH",14,45,17,true);
        LabelAt("选择电脑连接的家庭或私人网络",59,32,10,false);
        adapters.SetBounds(37,94,386,34);adapters.DropDownStyle=ComboBoxStyle.DropDownList;adapters.Font=new Font("Microsoft YaHei UI",10);Controls.Add(adapters);
        foreach(NetworkInterface a in NetworkInterface.GetAllNetworkInterfaces()){
            if(a.OperationalStatus!=OperationalStatus.Up||a.NetworkInterfaceType==NetworkInterfaceType.Loopback)continue;
            if(a.NetworkInterfaceType!=NetworkInterfaceType.Ethernet&&a.NetworkInterfaceType!=NetworkInterfaceType.Wireless80211)continue;
            foreach(UnicastIPAddressInformation addr in a.GetIPProperties().UnicastAddresses){
                if(!IsPrivate(addr.Address))continue;
                bool preferred=a.NetworkInterfaceType==NetworkInterfaceType.Wireless80211||a.GetIPProperties().GatewayAddresses.Count>0;
                int at=preferred?0:ips.Count;ips.Insert(at,addr.Address);adapters.Items.Insert(at,addr.Address+"    "+a.Name);
            }
        }
        if(ips.Count>0)adapters.SelectedIndex=0;
        PictureBox icon=new PictureBox();icon.SetBounds(134,184,192,192);
        using(MemoryStream ms=new MemoryStream(Resource("cover")))icon.Image=new Bitmap(Image.FromStream(ms));
        Controls.Add(icon);
        qr.SetBounds(82,139,296,296);qr.SizeMode=PictureBoxSizeMode.Zoom;Controls.Add(qr);qr.BringToFront();
        address.SetBounds(17,444,426,24);address.ReadOnly=true;address.TextAlign=HorizontalAlignment.Center;address.BorderStyle=BorderStyle.None;
        address.BackColor=BackColor;address.ForeColor=Color.FromArgb(7,75,112);address.Font=new Font("Consolas",10);Controls.Add(address);
        hint.SetBounds(15,467,430,66);hint.TextAlign=ContentAlignment.MiddleCenter;hint.Font=new Font("Microsoft YaHei UI",10);Controls.Add(hint);
        start.SetBounds(128,545,204,46);start.Font=new Font("Microsoft YaHei UI",12,FontStyle.Bold);start.BackColor=Color.FromArgb(255,213,45);start.FlatStyle=FlatStyle.Flat;
        start.Click+=delegate{Toggle();};Controls.Add(start);start.Enabled=ips.Count>0;
        FormClosed+=delegate{if(server!=null)server.Stop();};Stop();
    }
    // A build check restricted to a loopback listener. It never broadcasts or opens a UI.
    internal static int Probe(string png,string report){
        var listener=new TcpListener(IPAddress.Loopback,0);listener.Start(2);
        try{
            string u=Route(IPAddress.Loopback,((IPEndPoint)listener.LocalEndpoint).Port);
            Uri uri=new Uri(u);Listen(listener,uri);
            using(var q=Code(u))q.Save(png,ImageFormat.Png);
            using(var client=new WebClient()){
                client.Proxy=null;byte[] got=client.DownloadData(u);if(got.Length!=game.Length)return 3;
                for(int k=0;k<got.Length;k++)if(got[k]!=game[k])return 4;
                try{client.DownloadData(new Uri(uri,"/"));return 5;}catch(WebException e){if(((HttpWebResponse)e.Response).StatusCode!=HttpStatusCode.NotFound)return 6;}
            }
            File.WriteAllText(report,u);return 0;
        }finally{listener.Stop();}
    }
    [STAThread] static int Main(string[] args){
        if(args.Length==3&&args[0]=="--loopback-test")return Probe(args[1],args[2]);
        Application.EnableVisualStyles();Application.SetCompatibleTextRenderingDefault(false);Application.Run(new MobileGame());return 0;
    }
}
