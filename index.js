export default {
  async fetch(request) {

    const url = new URL(request.url);

    // ===============================
    // ROUTE: UI PAGE
    // ===============================
    if (request.method === "GET") {

      return new Response(htmlPage, {
        headers: {
          "content-type": "text/html;charset=UTF-8"
        }
      });

    }

    // ===============================
    // ROUTE: API PROCESS
    // ===============================
    if (request.method === "POST") {

      try {

        const { link } = await request.json();

        if (!link) {
          return json({ error: "Link tidak valid" }, 400);
        }

        // Ambil session dinamis
        const sessionResp = await fetch("https://vidraai.com/", {
          headers: {
            "User-Agent": "Mozilla/5.0"
          }
        });

        let vidraID =
          sessionResp.headers.get("X-Vidra-ID") ||
          extractCookie(sessionResp.headers.get("set-cookie"));

        if (!vidraID) {
          return json({ error: "Gagal ambil session" }, 500);
        }

        // Request remove watermark
        const apiResp = await fetch(
          "https://vidraai.com/webapi/api/remove-watermark",
          {
            method: "POST",
            headers: {
              "Content-Type": "application/json",
              "X-Vidra-CSRF": "vidra",
              "X-Vidra-ID": vidraID,
              "User-Agent": "Mozilla/5.0"
            },
            body: JSON.stringify({ link })
          }
        );

        const data = await apiResp.json();

        if (!data.url) {
          return json({ error: "Gagal memproses video" }, 500);
        }

        return json({
          success: true,
          url: data.url
        });

      } catch (err) {

        return json({
          error: err.message
        }, 500);

      }

    }

    return new Response("Not found", { status: 404 });

  }
};

// ===============================
// HTML PAGE
// ===============================

const htmlPage = `
<!DOCTYPE html>
<html>
<head>
<meta charset="UTF-8">
<title>Vidra Remover</title>

<style>

body{
background:#0f172a;
font-family:sans-serif;
color:white;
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
box-shadow:0 0 20px rgba(0,0,0,0.5);
}

textarea{
width:100%;
height:120px;
border-radius:10px;
border:none;
padding:10px;
font-size:16px;
}

button{
width:100%;
padding:15px;
margin-top:10px;
border:none;
border-radius:10px;
background:#2563eb;
color:white;
font-size:18px;
cursor:pointer;
}

button:hover{
background:#1d4ed8;
}

#loading{
display:none;
margin-top:10px;
text-align:center;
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

#error{
color:red;
margin-top:10px;
}

</style>

</head>
<body>

<div class="box">

<h2>Remove Watermark Video</h2>

<textarea id="link" placeholder="Paste link video di sini"></textarea>

<button onclick="processVideo()">Proses Video</button>

<div id="loading">Memproses...</div>

<div id="error"></div>

<video id="player" controls></video>

<button id="download">Simpan Video</button>

</div>

<script>

async function processVideo(){

const link = document.getElementById("link").value;

const loading = document.getElementById("loading");
const error = document.getElementById("error");
const player = document.getElementById("player");
const download = document.getElementById("download");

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
body:JSON.stringify({link})
});

const json = await resp.json();

if(json.error){
throw new Error(json.error);
}

player.src = json.url;
player.style.display="block";

download.style.display="block";
download.onclick=()=>window.open(json.url);

}catch(e){

error.innerText=e.message;

}

loading.style.display="none";

}

</script>

</body>
</html>
`;

// ===============================
// HELPERS
// ===============================

function extractCookie(cookie) {

  if (!cookie) return null;

  const match = cookie.match(/X-Vidra-ID=([^;]+)/);

  return match ? match[1] : null;
}

function json(data, status = 200) {

  return new Response(JSON.stringify(data), {
    status,
    headers: {
      "Content-Type": "application/json",
      "Access-Control-Allow-Origin": "*"
    }
  });

}
