using System;
using System.IO;
using System.Linq;
using System.Text;
using System.Text.Json;
using System.Collections.Generic;
using System.Diagnostics;
using System.Security.Cryptography;
using System.Runtime.InteropServices;
using System.Threading.Tasks;

// Read-only catalog bridge. Account URLs never leave the root-owned cache.
class Catalogs {
 const string Data="/opt/usr/home/owner/apps_rw/NuvioTV002.Nuvio/data";
 const string Dir="/home/owner/share/settle-personal/kaze-nuvio";
 [DllImport("libc")] static extern int chmod(string file,uint mode);
 public class Source {public string key{get;set;} public string name{get;set;} public string provider{get;set;} public string type{get;set;} public string[] genres{get;set;} public bool genreRequired{get;set;} public bool searchOnly{get;set;} public bool supported{get;set;} public string url{get;set;} public string id{get;set;} public string query{get;set;} }
 public class Registry {public string fingerprint{get;set;} public long at{get;set;} public List<Source> sources{get;set;} public int failures{get;set;} }
 static string S(JsonElement e,string key){return e.ValueKind==JsonValueKind.Object&&e.TryGetProperty(key,out var v)&&v.ValueKind==JsonValueKind.String?v.GetString():"";}
 static string Hash(string value){using(var h=SHA256.Create())return BitConverter.ToString(h.ComputeHash(Encoding.UTF8.GetBytes(value))).Replace("-","").ToLowerInvariant();}
 static string ReadAccount(string path){var text=File.ReadAllText(path);if(text.StartsWith("NVCONTA 1\n")){for(int n=0;n<5;n++)text=text.Substring(text.IndexOf('\n')+1);}return text;}
 static void Save(string name,object value){Directory.CreateDirectory(Dir);chmod(Dir,448);var p=Dir+"/"+name;File.WriteAllText(p+".tmp",JsonSerializer.Serialize(value));chmod(p+".tmp",384);File.Move(p+".tmp",p,true);}
 static string Esc(string s){return s.Replace("\\","\\\\").Replace("\"","\\\"").Replace("\r","").Replace("\n","");}
 static async Task<JsonDocument> Get(string url){
  if(!Uri.TryCreate(url,UriKind.Absolute,out var uri)||uri.Scheme!="https")throw new Exception("Fonte sem HTTPS");
  var p=new Process{StartInfo=new ProcessStartInfo("/usr/bin/curl"){UseShellExecute=false,RedirectStandardInput=true,RedirectStandardOutput=true,RedirectStandardError=true}};
  p.StartInfo.ArgumentList.Add("--config");p.StartInfo.ArgumentList.Add("-");p.Start();
  await p.StandardInput.WriteAsync("silent\nshow-error\nfail\nlocation\nproto = \"=https\"\nproto-redir = \"=https\"\nmax-redirs = 3\nconnect-timeout = 4\nmax-time = 12\nmax-filesize = 2097152\nurl = \""+Esc(url)+"\"\n");p.StandardInput.Close();
  var output=p.StandardOutput.ReadToEndAsync();var error=p.StandardError.ReadToEndAsync();
  if(!p.WaitForExit(15000)){p.Kill();throw new Exception("A fonte demorou para responder");}
  var text=await output;await error;if(p.ExitCode!=0||text.Length>2097152)throw new Exception("Fonte indisponível");return JsonDocument.Parse(text);
 }
 static object Public(Source s){return new{s.key,s.name,s.provider,s.type,s.genres,s.genreRequired,s.searchOnly,s.supported};}
 static int Profile(){int n;return File.Exists(Data+"/perfil.txt")&&int.TryParse(File.ReadAllText(Data+"/perfil.txt").Trim(),out n)&&n>=1&&n<=32?n:1;}
 static async Task<Registry> List(bool force){
  var profile=Profile();var path=Data+"/conta-addons-aplicados-p"+profile+".json";
  if(!File.Exists(path))path=Data+"/conta-addons-p"+profile+".json";
  if(!File.Exists(path))throw new Exception("Abra o Nuvio para carregar as fontes deste perfil");
  var account=ReadAccount(path);var fingerprint=Hash(profile+"|"+account);var now=DateTimeOffset.UtcNow.ToUnixTimeMilliseconds();
  if(!force&&File.Exists(Dir+"/registry.json"))try{var old=JsonSerializer.Deserialize<Registry>(File.ReadAllText(Dir+"/registry.json"));if(old.fingerprint==fingerprint&&now-old.at<86400000)return old;}catch{}
  var registry=new Registry{fingerprint=fingerprint,at=now,sources=new List<Source>()};
  using(var doc=JsonDocument.Parse(account)){
   foreach(var addon in doc.RootElement.EnumerateArray()){
    if(addon.TryGetProperty("enabled",out var enabled)&&enabled.ValueKind==JsonValueKind.False)continue;
    var url=S(addon,"url");var name=S(addon,"name");
    // Stream/subtitle-only services are not catalog sources. Read metadata providers only.
    if(!System.Text.RegularExpressions.Regex.IsMatch(name,"metadata|bingecat|pengu|cinemeta|catalog|tmdb|trakt",System.Text.RegularExpressions.RegexOptions.IgnoreCase))continue;
    try{
     var manifestUrl=url.Replace("stremio://","https://");var uri=new Uri(manifestUrl);var basePath=uri.GetLeftPart(UriPartial.Path);if(basePath.EndsWith("/manifest.json"))basePath=basePath.Substring(0,basePath.Length-14);else basePath=basePath.TrimEnd('/');
     if(!uri.AbsolutePath.EndsWith("/manifest.json"))manifestUrl=basePath+"/manifest.json"+uri.Query;
     using(var manifest=await Get(manifestUrl)){
      if(!manifest.RootElement.TryGetProperty("catalogs",out var cats)||cats.ValueKind!=JsonValueKind.Array)continue;
      foreach(var cat in cats.EnumerateArray()){
       var type=S(cat,"type");if(type!="movie"&&type!="series")continue;var id=S(cat,"id");if(String.IsNullOrEmpty(id))continue;
       var genres=new List<string>();var required=false;var search=false;var genreRequired=false;
       if(cat.TryGetProperty("extra",out var extras)&&extras.ValueKind==JsonValueKind.Array)foreach(var extra in extras.EnumerateArray()){
        var extraName=S(extra,"name");var isRequired=extra.TryGetProperty("isRequired",out var req)&&req.ValueKind==JsonValueKind.True;
        if(extraName=="search"){search=true;if(isRequired)required=true;}
        else if(extraName=="genre"&&extra.TryGetProperty("options",out var options)&&options.ValueKind==JsonValueKind.Array){foreach(var genre in options.EnumerateArray())if(genre.ValueKind==JsonValueKind.String)genres.Add(genre.GetString());if(isRequired){genreRequired=true;if(genres.Count==0)required=true;}}
        else if(isRequired)required=true;
       }
       var key=Hash(profile+"|"+url+"|"+type+"|"+id).Substring(0,24);if(registry.sources.Any(s=>s.key==key))continue;
       registry.sources.Add(new Source{key=key,name=String.IsNullOrEmpty(S(cat,"name"))?id:S(cat,"name"),provider=name,type=type,genres=genres.Take(200).ToArray(),genreRequired=genreRequired,searchOnly=search&&required,supported=!required,url=basePath,id=id,query=uri.Query});
       if(registry.sources.Count>=500)break;
      }
     }
    }catch{registry.failures++;}
   }
  }
  if(registry.sources.Count==0&&registry.failures>0&&File.Exists(Dir+"/registry.json")){
   var old=JsonSerializer.Deserialize<Registry>(File.ReadAllText(Dir+"/registry.json"));if(old.fingerprint==fingerprint){old.failures=registry.failures;return old;}
  }
  Save("registry.json",registry);return registry;
 }
 static async Task<object> Items(string key,string genre,bool force){
  if(!System.Text.RegularExpressions.Regex.IsMatch(key??"","^[a-f0-9]{24}$"))throw new Exception("Catálogo inválido");
  var registry=await List(false);var source=registry.sources.FirstOrDefault(s=>s.key==key&&s.supported);if(source==null)throw new Exception("Catálogo não disponível neste perfil");
  if(genre==""&&source.genreRequired)genre=source.genres.FirstOrDefault()??"";
  if(genre!=""&&!source.genres.Contains(genre))throw new Exception("Gênero não disponível");
  var file="items-"+key+"-"+Hash(genre).Substring(0,12)+".json";var now=DateTimeOffset.UtcNow.ToUnixTimeMilliseconds();
  if(!force&&File.Exists(Dir+"/"+file))try{var text=File.ReadAllText(Dir+"/"+file);using(var old=JsonDocument.Parse(text)){if(now-old.RootElement.GetProperty("at").GetInt64()<21600000)return old.RootElement.Clone();}}catch{}
  var extra=genre==""?"":"/genre="+Uri.EscapeDataString(genre);
  using(var doc=await Get(source.url+"/catalog/"+Uri.EscapeDataString(source.type)+"/"+Uri.EscapeDataString(source.id)+extra+".json"+source.query)){
   if(!doc.RootElement.TryGetProperty("metas",out var metas)||metas.ValueKind!=JsonValueKind.Array)throw new Exception("A fonte não retornou títulos");
   var items=new List<object>();foreach(var meta in metas.EnumerateArray().Take(40)){
    var id=S(meta,"id");if(String.IsNullOrEmpty(id))continue;
    items.Add(new{id,name=S(meta,"name"),type=source.type,poster=S(meta,"poster"),releaseInfo=S(meta,"releaseInfo"),description=S(meta,"description"),imdb_id=S(meta,"imdb_id"),tmdb_id=S(meta,"tmdb_id")});
   }
   var result=new{at=now,profile=Profile(),items};Save(file,result);return result;
  }
 }
 static async Task Main(string[] args){try{
  if(args.Length==0||args[0]=="list"){var r=await List(args.Contains("--force"));Console.WriteLine(JsonSerializer.Serialize(new{at=r.at,profile=Profile(),sources=r.sources.Select(Public),failures=r.failures}));}
  else if(args[0]=="items"&&args.Length>=2){var genre=args.Length>=3?Encoding.UTF8.GetString(Convert.FromBase64String(args[2])):"";Console.WriteLine(JsonSerializer.Serialize(await Items(args[1],genre,args.Contains("--force"))));}
  else throw new Exception("Comando inválido");
 }catch(Exception){Console.WriteLine(JsonSerializer.Serialize(new{error="Não foi possível consultar os catálogos do Nuvio. Abra o Nuvio, confira a rede e tente sincronizar novamente."}));Environment.ExitCode=0;}}
}
