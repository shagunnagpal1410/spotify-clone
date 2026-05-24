let currentsong = new Audio();
let allsongs;
let folder = "/song1/";
let str = folder;
function formatTime(seconds) {
    if (isNaN(seconds) || seconds < 0) {
        return '00:00';
    }
    let mins = Math.floor(seconds / 60);

    let secs = Math.floor(seconds % 60);

    mins = String(mins).padStart(2, "0");

    secs = String(secs).padStart(2, "0");

    return `${mins}:${secs}`;
}
async function getsongs(val) {
    let a = await fetch("http://127.0.0.1:5500/frontend/spotify/songs/" + val);
    let response = await a.text();
    let div = document.createElement("div");
    div.innerHTML = response;
    let songs = [];
    let allSongs = div.getElementsByTagName("a");
    for (let index = 0; index < allSongs.length; index++) {
        const element = allSongs[index];
        if (element.href.endsWith(".mp3")) {
            songs.push(element.href);
        }
    }
    return songs;
}
const playmusic = (track) => {
    let x = document.querySelector(".songinfo");
    x.innerHTML = track;
    let y = document.querySelector(".songtime");
    y.innerHTML = "00:00/00:00";
    currentsong.src = `http://127.0.0.1:5500/frontend/spotify/songs${folder}${track}.mp3`;
    currentsong.play();
    pl.src = "pause.svg";
    pl.style.height = "20px";
    let z = document.querySelector(".playbar");
    z.style.backgroundColor = "#1DB954";
}
async function displayalbums() {
     let a = await fetch("http://127.0.0.1:5500/frontend/spotify/songs/");
    let response = await a.text();
    let div = document.createElement("div");
    div.innerHTML = response;
    let anchors=div.getElementsByTagName("a");
    Array.from(anchors).forEach(async a => {
        if (a.href.includes("/songs/")) {
            let fol=a.href.split("/").slice(-1)[0];
             let x = await fetch(`http://127.0.0.1:5500/frontend/spotify/songs/${fol}/info.json`);
             let response = await x.json();
             cardcontainer=document.querySelector(".cardcontainer");
             cardcontainer.innerHTML=cardcontainer.innerHTML+`<div data-folder=${fol} class="card">
                        <div class="play"> <img src="play.svg"> </div>
                        <img src=${response.pic}>
                        <h2>${response.title}</h2>
                        <p>${response.description}</p>
                    </div>`
        }
    });;
}
async function main() {
    //display all the albums
    await displayalbums();
    allsongs = await getsongs(folder);
    document.querySelectorAll(".card").forEach(card => {
        card.addEventListener("click", async () => {
            folder = `/${card.dataset.folder}/`;
            allsongs = await getsongs(folder);
            console.log(allsongs);
            var audio = new Audio(allsongs[0]);
            let songUL = document.querySelector(".songlist ul");
            songUL.innerHTML = "";
            for (const song of allsongs) {
                let songname = song
                    .split(folder)[1]
                    .replace(".mp3", "");
                songUL.innerHTML += `
        <li>
            <img src="music.svg">
            <div class="info">
                <div>${songname}</div>
            </div>
            <div class="playnow">
                <div class="box1">Play Now</div>
                <div class="box2">
                    <img src="play-button-svgrepo-com.svg">
                </div>
            </div>
        </li>
    `;
            }
            let x = document.querySelector(".songlist");
    let y = x.getElementsByTagName("li");
    for (const e of y) {
        let z = e.querySelector(".info>div").innerHTML;
        e.addEventListener("click", () => {
            playmusic(z);
        });
    }
        })
    });

    let pl = document.getElementById("pl");
    let prev = document.getElementById("prev");
    let next = document.getElementById("next");
    pl.addEventListener("click", () => {
        if (currentsong.paused) {
            pl.src = "pause.svg";
            pl.style.height = "20px";
            currentsong.play();
        }
        else {
            pl.src = "play-button-svgrepo-com.svg";
            pl.style.height = "30px"
            currentsong.pause()
        }
    })
    currentsong.addEventListener(("timeupdate"), () => {
        let currtime = formatTime(currentsong.currentTime);
        let dur = formatTime(currentsong.duration);
        let y = document.querySelector(".songtime");
        y.innerHTML = currtime + ":" + dur;
        let cir = document.querySelector(".circle");
        cir.style.left = Math.floor(currentsong.currentTime * 100 / currentsong.duration).toString() + "%";
    })
    document.querySelector(".seekbar").addEventListener("click", e => {
        let cir = document.querySelector(".circle");
        let percent = e.offsetX / (e.target.getBoundingClientRect().width) * 100;
        currentsong.currentTime = (percent * currentsong.duration / 100);
        cir.style.left = (e.offsetX / (e.target.getBoundingClientRect().width) * 100).toString() + "%";
    })
    document.querySelector(".hamburger").addEventListener("click", () => {
        document.querySelector(".left").style.left = 0;
    })
    document.querySelector(".cross").addEventListener("click", () => {
        document.querySelector(".left").style.left = "-100%";
    })
    prev.addEventListener("click", () => {
        let indx = allsongs.indexOf(currentsong.src);
        if (indx > 0) {
            currentsong.src = allsongs[indx - 1]
        }
        playmusic(`${currentsong.src.split(folder)[1].split(".mp3")[0]}`);
    })
    next.addEventListener("click", () => {
        let indx = allsongs.indexOf(currentsong.src);
        if (indx < allsongs.length - 1) {
            currentsong.src = allsongs[indx + 1]
        }
        playmusic(`${currentsong.src.split(folder)[1].split(".mp3")[0]}`);
    })
    document.querySelector("input").addEventListener("change", (e) => {
        currentsong.volume = parseInt(e.target.value) / 100;
    })
    document.querySelector(".volup").addEventListener("click",()=> {
        let volup=document.querySelector(".volup");
        if (currentsong.muted) {
            volup.src="volume-speaker-svgrepo-com.svg";
            currentsong.muted=false;
            document.querySelector("input").value=100;
        }
        else {
            volup.src="mute.svg";
            currentsong.muted=true;
            document.querySelector("input").value=0;
        }
    })
}
main();
