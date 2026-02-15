export default {
  async fetch(request) {

    if (request.method === "GET") {
      return new Response(html, {
        headers: { "content-type": "text/html" }
      });
    }

    if (request.method === "POST") {

      try {

        const { link } = await request.json();

        if (!link) {
          return json({ error: "Link kosong" }, 400);
        }

        // Request ke vid7 API
        const resp = await fetch(
          "https://vid7.link/api/sora-download",
          {
            method: "POST",
            headers: {
              "Content-Type": "application/json"
            },
            body: JSON.stringify({
              shareLink: link
            })
          }
        );

        const data = await resp.json();

        if (!data.success) {
          return json({ error: "Gagal download video" }, 500);
        }

        const videoURL =
          data.data.downloads[0].url;

        return json({
          success: true,
          url: videoURL
        });

      } catch (e) {

        return json({
          error: e.message
        }, 500);

      }

    }

    return new Response("Not found", { status: 404 });

  }
};



// ======================
// HTML UI
// ======================

const html = `
<!DOCTYPE html>
<html>
<head>
<meta charset="UTF-8">
<title>Sora Downloader</title>

<style>

body{
background:#0f172a;
color:white;
font-family:sans-serif;
display:flex;
justify-content:center;
align-items:center;
height:100vh;
margin:0;
}

.box{
width:600px;
background:#1e293b;
padding:20px;
border-radius:15px;
}

textarea{
width:100%;
height:120px;
padding:10px;
font-size:16px;
border-radius:10px;
border:none;
}

button{
width:100%;
padding:15px;
margin-top:10px;
font-size:18px;
background:#2563eb;
color:white;
border:none;
border-radius:10px;
cursor:pointer;
}

button:hover{
background:#1d4ed8;
}

video{
width:100%;
margin-top:15px;
border-radius:10px;
display:none;
}

#download{
display:none;
background:#16a34a;
}

#loading{
display:none;
margin-top:10px;
}

#error{
color:red;
margin-top:10px;
}

</style>

</head>
<body>

<div class="box">

<h2>Sora Video Downloader</h2>

<textarea id="link"
placeholder="Paste link sora.chatgpt.com"></textarea>

<button onclick="processVideo()">
Proses Video
</button>

<div id="loading">
Memproses...
</div>

<div id="error"></div>

<video id="player" controls></video>

<button id="download">
Simpan Video
</button>

</div>

<script>

async function processVideo(){

const link =
document.getElementById("link").value;

const loading =
document.getElementById("loading");

const error =
document.getElementById("error");

const player =
document.getElementById("player");

const download =
document.getElementById("download");

error.innerText="";
loading.style.display="block";
player.style.display="none";
download.style.display="none";

try{

const resp = await fetch("/",{

method:"POST",

headers:{
"Content-Type":"application/json"
},

body:JSON.stringify({
link:link
})

});

const json = await resp.json();

if(json.error){
throw new Error(json.error);
}

player.src = json.url;
player.style.display="block";

download.style.display="block";

download.onclick=()=>{
window.open(json.url);
};

}
catch(e){

error.innerText=e.message;

}

loading.style.display="none";

}

</script>

</body>
</html>
`;



// ======================
// JSON helper
// ======================

function json(data, status=200){

return new Response(
JSON.stringify(data),
{
status,
headers:{
"content-type":"application/json",
"Access-Control-Allow-Origin":"*"
}
}
);

}
