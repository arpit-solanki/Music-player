/* ==================================
   MUSIC PLAYER
================================== */


const audio =
    document.getElementById("audio");

const songUpload =
    document.getElementById("songUpload");

const songsContainer =
    document.getElementById("songs");

const songNumber =
    document.getElementById("songNumber");

const search =
    document.getElementById("search");


const playButton =
    document.getElementById("play");

const previousButton =
    document.getElementById("previous");

const nextButton =
    document.getElementById("next");

const shuffleButton =
    document.getElementById("shuffle");

const repeatButton =
    document.getElementById("repeat");


const progressBar =
    document.getElementById("progressBar");

const volume =
    document.getElementById("volume");

const mute =
    document.getElementById("mute");


const currentTitle =
    document.getElementById("currentTitle");

const currentArtist =
    document.getElementById("currentArtist");

const currentTime =
    document.getElementById("currentTime");

const totalTime =
    document.getElementById("totalTime");

const cover =
    document.getElementById("cover");

const like =
    document.getElementById("like");


const darkMode =
    document.getElementById("darkMode");


/* ==================================
   SONG ARRAY
================================== */


let songs = [];


/*
    This array stores the songs
    selected by the user.
*/


let currentSongIndex = -1;

let shuffle = false;

let repeat = false;

let liked = new Set();


/* ==================================
   ADD SONGS
================================== */

songUpload.addEventListener(
    "change",
    function () {

        const files =
            Array.from(
                songUpload.files
            );


        if (files.length === 0) {

            return;

        }


        files.forEach(
            function (file) {

                if (
                    !file.type.startsWith(
                        "audio/"
                    )
                ) {

                    return;

                }


                const song = {

                    name:
                        file.name.replace(
                            /\.[^/.]+$/,
                            ""
                        ),

                    artist:
                        "My Music",

                    file: file,

                    url:
                        URL.createObjectURL(
                            file
                        )

                };


                songs.push(song);

            }
        );


        displaySongs();


        /*
            Automatically select first song
            after adding songs.
        */

        if (
            currentSongIndex === -1 &&
            songs.length > 0
        ) {

            loadSong(0);

        }


        songUpload.value = "";

    }
);


/* ==================================
   DISPLAY SONGS
================================== */

function displaySongs() {

    const text =
        search.value.toLowerCase();


    const filtered =
        songs.filter(
            song =>
                song.name
                    .toLowerCase()
                    .includes(text)
        );


    songNumber.textContent =
        `${filtered.length} song${
            filtered.length === 1
                ? ""
                : "s"
        }`;


    if (filtered.length === 0) {

        songsContainer.innerHTML = `

            <div class="no-song">

                <div>
                    🎵
                </div>

                <h3>
                    No songs found
                </h3>

                <p>
                    Click 📁 Add Songs to
                    select an MP3 file.
                </p>

            </div>

        `;

        return;

    }


    songsContainer.innerHTML =
        filtered.map(
            (song) => {

                const realIndex =
                    songs.indexOf(song);


                return `

                    <div
                        class="song ${
                            realIndex ===
                            currentSongIndex
                                ? "active"
                                : ""
                        }"
                    >

                        <button
                            class="song-cover"
                            onclick="loadSong(${realIndex}); playSong()"
                        >
                            ▶
                        </button>


                        <div>

                            <div class="song-name">

                                ${escapeHTML(
                                    song.name
                                )}

                            </div>

                            <div class="song-artist">

                                ${song.artist}

                            </div>

                        </div>


                        <div
                            class="song-duration"
                            id="duration-${realIndex}"
                        >
                            --
                        </div>


                        <button
                            onclick="loadSong(${realIndex}); playSong()"
                        >
                            ▶
                        </button>


                        <button
                            onclick="deleteSong(${realIndex})"
                        >
                            🗑
                        </button>

                    </div>

                `;

            }
        ).join("");


    /*
        Load duration for every song.
    */

    filtered.forEach(
        (song) => {

            const index =
                songs.indexOf(song);


            const tempAudio =
                new Audio();


            tempAudio.src =
                song.url;


            tempAudio.addEventListener(
                "loadedmetadata",
                () => {

                    const element =
                        document.getElementById(
                            `duration-${index}`
                        );


                    if (element) {

                        element.textContent =
                            formatTime(
                                tempAudio.duration
                            );

                    }

                }
            );

        }
    );

}


/* ==================================
   LOAD SONG
================================== */

function loadSong(index) {

    if (
        index < 0 ||
        index >= songs.length
    ) {

        return;

    }


    currentSongIndex =
        index;


    const song =
        songs[index];


    audio.src =
        song.url;


    currentTitle.textContent =
        song.name;


    currentArtist.textContent =
        song.artist;


    cover.textContent =
        "🎵";


    progressBar.value = 0;


    currentTime.textContent =
        "0:00";


    totalTime.textContent =
        "0:00";


    displaySongs();

}


/* ==================================
   PLAY
================================== */

function playSong() {

    if (
        currentSongIndex === -1
    ) {

        if (songs.length === 0) {

            alert(
                "Please click '📁 Add Songs' and select an MP3 file first."
            );

            return;

        }


        loadSong(0);

    }


    audio.play()
        .then(
            () => {

                playButton.textContent =
                    "⏸";

            }
        )
        .catch(
            () => {

                alert(
                    "The browser could not play this file."
                );

            }
        );

}


/* ==================================
   PLAY / PAUSE
================================== */

playButton.addEventListener(
    "click",
    function () {

        if (
            currentSongIndex === -1
        ) {

            playSong();

            return;

        }


        if (audio.paused) {

            playSong();

        }

        else {

            audio.pause();

        }

    }
);


/* ==================================
   PAUSE
================================== */

audio.addEventListener(
    "pause",
    function () {

        playButton.textContent =
            "▶";

    }
);


/* ==================================
   PLAY EVENT
================================== */

audio.addEventListener(
    "play",
    function () {

        playButton.textContent =
            "⏸";

        displaySongs();

    }
);


/* ==================================
   NEXT
================================== */

nextButton.addEventListener(
    "click",
    function () {

        if (songs.length === 0) {

            return;

        }


        let next;


        if (
            shuffle &&
            songs.length > 1
        ) {

            next =
                Math.floor(
                    Math.random() *
                    songs.length
                );

        }

        else {

            next =
                currentSongIndex + 1;


            if (
                next >= songs.length
            ) {

                next = 0;

            }

        }


        loadSong(next);

        playSong();

    }
);


/* ==================================
   PREVIOUS
================================== */

previousButton.addEventListener(
    "click",
    function () {

        if (songs.length === 0) {

            return;

        }


        if (
            audio.currentTime > 3
        ) {

            audio.currentTime = 0;

            return;

        }


        let previous =
            currentSongIndex - 1;


        if (previous < 0) {

            previous =
                songs.length - 1;

        }


        loadSong(previous);

        playSong();

    }
);


/* ==================================
   SHUFFLE
================================== */

shuffleButton.addEventListener(
    "click",
    function () {

        shuffle =
            !shuffle;


        shuffleButton.style.color =
            shuffle
                ? "#315dcc"
                : "";

    }
);


/* ==================================
   REPEAT
================================== */

repeatButton.addEventListener(
    "click",
    function () {

        repeat =
            !repeat;


        repeatButton.style.color =
            repeat
                ? "#315dcc"
                : "";

    }
);


/* ==================================
   SONG ENDED
================================== */

audio.addEventListener(
    "ended",
    function () {

        if (repeat) {

            loadSong(
                currentSongIndex
            );

            playSong();

        }

        else {

            nextButton.click();

        }

    }
);


/* ==================================
   PROGRESS
================================== */

audio.addEventListener(
    "timeupdate",
    function () {

        if (
            !audio.duration
        ) {

            return;

        }


        progressBar.value =
            (
                audio.currentTime /
                audio.duration
            ) * 100;


        currentTime.textContent =
            formatTime(
                audio.currentTime
            );

    }
);


/* ==================================
   DURATION
================================== */

audio.addEventListener(
    "loadedmetadata",
    function () {

        totalTime.textContent =
            formatTime(
                audio.duration
            );

    }
);


/* ==================================
   PROGRESS SEEK
================================== */

progressBar.addEventListener(
    "input",
    function () {

        if (
            !audio.duration
        ) {

            return;

        }


        audio.currentTime =
            (
                progressBar.value / 100
            ) * audio.duration;

    }
);


/* ==================================
   VOLUME
================================== */

volume.addEventListener(
    "input",
    function () {

        audio.volume =
            volume.value;


        mute.textContent =
            audio.volume == 0
                ? "🔇"
                : "🔊";

    }
);


/* ==================================
   MUTE
================================== */

mute.addEventListener(
    "click",
    function () {

        audio.muted =
            !audio.muted;


        mute.textContent =
            audio.muted
                ? "🔇"
                : "🔊";

    }
);


/* ==================================
   SEARCH
================================== */

search.addEventListener(
    "input",
    function () {

        displaySongs();

    }
);


/* ==================================
   DELETE SONG
================================== */

function deleteSong(index) {

    const song =
        songs[index];


    URL.revokeObjectURL(
        song.url
    );


    /*
        If deleting currently playing song
    */

    if (
        index === currentSongIndex
    ) {

        audio.pause();

        audio.src = "";

        currentSongIndex = -1;

        currentTitle.textContent =
            "No song selected";

        currentArtist.textContent =
            "Add a song to start";

        playButton.textContent =
            "▶";

    }


    songs.splice(
        index,
        1
    );


    /*
        Adjust index.
    */

    if (
        currentSongIndex > index
    ) {

        currentSongIndex--;

    }


    displaySongs();

}


/* ==================================
   LIKE
================================== */

like.addEventListener(
    "click",
    function () {

        if (
            currentSongIndex === -1
        ) {

            return;

        }


        if (
            liked.has(
                currentSongIndex
            )
        ) {

            liked.delete(
                currentSongIndex
            );

            like.textContent =
                "♡";

        }

        else {

            liked.add(
                currentSongIndex
            );

            like.textContent =
                "♥";

            like.style.color =
                "#e64d72";

        }

    }
);


/* ==================================
   DARK MODE
================================== */

darkMode.addEventListener(
    "click",
    function () {

        document.body.classList.toggle(
            "dark"
        );


        if (
            document.body.classList.contains(
                "dark"
            )
        ) {

            darkMode.textContent =
                "☀️";

        }

        else {

            darkMode.textContent =
                "🌙";

        }

    }
);


/* ==================================
   FORMAT TIME
================================== */

function formatTime(seconds) {

    if (
        !Number.isFinite(seconds)
    ) {

        return "0:00";

    }


    const minutes =
        Math.floor(
            seconds / 60
        );


    const secondsPart =
        Math.floor(
            seconds % 60
        )
        .toString()
        .padStart(2, "0");


    return `${minutes}:${secondsPart}`;

}


/* ==================================
   SECURITY
================================== */

function escapeHTML(text) {

    return text.replace(
        /[&<>"']/g,
        function (character) {

            const map = {

                "&": "&amp;",

                "<": "&lt;",

                ">": "&gt;",

                '"': "&quot;",

                "'": "&#039;"

            };


            return map[character];

        }
    );

}


/* ==================================
   START
================================== */

audio.volume =
    0.8;

displaySongs();