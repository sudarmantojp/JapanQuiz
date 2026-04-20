let dragged;
let originalData = [];
let currentPage = 1;
const rowsPerPage = 20;
let pageData;
let count = 0;
let fsname = "";


let i = 0;
let j = 0;
let dataName = "reading";
let romajiBtn = "Romaji : ON";
let dataContent = "Indonesia";

let showRomaji = false;

let sf = document.getElementById("acakBtn");

// Open file JSON manual
document.getElementById('fileInput').addEventListener('change', handleFileSelect);

function handleFileSelect(event) {
  const file = event.target.files[0];
  if (!file) return;
  const fs = file.name;
  fsname = fs.substring(0, fs.lastIndexOf(".json"));
  console.log(fsname); // "name"
  var lbl = document.getElementById("lable")
  lbl.innerHTML = fsname;
  const reader = new FileReader();
  
  reader.onload = function(e) {
    try {
      const jsonContent = JSON.parse(e.target.result);
      originalData = jsonContent;

      loadIndonesiaFromJson();
      renderPagination();

    } catch (error) {
      console.error('Gagal membaca file JSON:', error);
      alert('File tidak valid.');
    }
  };
  reader.readAsText(file);
  const validateBtn = document.getElementById('validateBtn');
  validateBtn.addEventListener('click', validateTable);
  sf.addEventListener('click', shuffledFunc);
  count = 0;
  sf.innerHTML = "Shuffled : OFF"
}

function loadIndonesiaFromJson() {

  const start = (currentPage - 1) * rowsPerPage;
  const end = start + rowsPerPage;
  pageData = originalData.slice(start, end);
  let shuffledIndonesia;
  // Ambil hanya indonesia-nya lalu acak
  
  
  shuffledIndonesia = pageData.map(item => item[dataName]);
  //console.log(pageData.map(item => item.reading));
  // Generate tabel
  const tbody = document.getElementById('sortable');
  tbody.innerHTML = "";

  pageData.forEach((item, index) => {
    const tr = document.createElement('tr');
    tr.innerHTML = `
      <td class="no">${start  + index + 1}</td>
      <td id="kanji"name="${item.kanji}">${item.kanji}<br><label id="romaji" class = "${showRomaji ? 'romajiOff':''}">
      ${" ~ "+item.reading}</label></td>
      <td class="indonesia" draggable="true">${shuffledIndonesia[index]}</td>
    `;
    tbody.appendChild(tr);
  });
  

const rows = tbody.querySelectorAll("tr");

// Fungsi untuk bicara
function speak(text, lang) {
  const utterance = new SpeechSynthesisUtterance(text);
  utterance.lang = lang; // Ganti "en-US" atau "id-ID" sesuai kebutuhan
  speechSynthesis.speak(utterance);
}

// Tambahkan event klik pada tiap sel <td>
rows.forEach((row) => {
  const cells = row.querySelectorAll("td");
  cells.forEach((cell,index) => {
    cell.addEventListener("click", () => {
      //const text = cell.textContent.trim();
      const childNode = cell.childNodes;
      childNode.forEach((node)=>{
         if (node.nodeType == Node.TEXT_NODE)
         {
           //console.log(node.textContent);
           //console.log(index);
           
           if (index == 1) {
             speak(node.textContent, "ja-JP");
           }
           if (index == 2) {
             speak(node.textContent, "id-ID");
           }
         }
      })
    });
  });
});
}


function shuffledFunc(){
  if(count == 0){
    count = 1;
    shuffledID();
    sf.innerHTML = "Shuffled : ON"
  }
  else{
    count = 0;
    loadIndonesiaFromJson();
    sf.innerHTML = "Shuffled : OFF"
  }
}

function shuffledID(){
  const start = (currentPage - 1) * rowsPerPage;
  const end = start + rowsPerPage;
  pageData = originalData.slice(start, end);
  
  // Ambil hanya indonesia-nya lalu acak
  const shuffledIndonesia = pageData.map(item => item[dataName]);
  shuffle(shuffledIndonesia);

  // Generate tabel
  const tbody = document.getElementById('sortable');
  tbody.innerHTML = "";

  pageData.forEach((item, index) => {
    const tr = document.createElement('tr');
    tr.innerHTML = `
      <td class="no">${start  + index + 1}</td>
      <td id="kanji"name="${item.kanji}">${item.kanji}<br><label id="romaji" class="${showRomaji?'romajiOff':''}">
      ${" ~ "+item.reading}</label></td>
      <td class="indonesia" draggable="true">${shuffledIndonesia[index]}</td>
    `;
    tbody.appendChild(tr);
    console.log(shuffledIndonesia[index])
  });
  enableSelect();
}
// Fungsi Shuffle (acak array Fisher-Yates)
function shuffle(array) {
  for (let i = array.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [array[i], array[j]] = [array[j], array[i]];
  }
}

function enableSelect() {
  const table = document.querySelector('#sortable');
  let selected = [];

  // Inisialisasi suara klik
  const clickSound = new Audio('https://www.soundjay.com/buttons/sounds/button-29.mp3');

  table.querySelectorAll('tr').forEach((row, index) => {
    const meaningCell = row.cells[2];
    meaningCell.style.cursor = 'pointer';

    meaningCell.addEventListener('click', () => {
      // Mainkan suara
      clickSound.currentTime = 0;
      //clickSound.play();

      // Getarkan perangkat (jika didukung)
      if (navigator.vibrate) {
        navigator.vibrate(100); // getar 100ms
      }

      const foundIndex = selected.findIndex(item => item.cell === meaningCell);

      if (foundIndex !== -1) {
        // Jika cell sudah dipilih, batalkan
        selected[foundIndex].cell.classList.remove('selectWord');
        selected.splice(foundIndex, 1);
        return;
      }

      // Tambahkan cell ke pilihan
      selected.push({ cell: meaningCell, index, word: meaningCell.textContent.trim() });
      meaningCell.classList.add('selectWord');

      if (selected.length === 2) {
        const [first, second] = selected;

        // Animasi cell pertama
        $(first.cell).animate({
          opacity: 0,
          marginLeft: '50px'
        }, 300, function () {
          first.cell.textContent = second.word;
          $(first.cell).css({ marginLeft: '-50px' }).animate({
            opacity: 1,
            marginLeft: '0px'
          }, 100);
        });

        // Animasi cell kedua
        $(second.cell).animate({
          opacity: 0,
          marginLeft: '50px'
        }, 300, function () {
          second.cell.textContent = first.word;
          $(second.cell).css({ marginLeft: '-50px' }).animate({
            opacity: 1,
            marginLeft: '0px'
          }, 100);
        });

        // Hapus highlight
        first.cell.classList.remove('selectWord');
        second.cell.classList.remove('selectWord');

        // Kosongkan pilihan
        selected = [];
      }
    });
  });
}


// Validasi jawaban
function validateTable() {
  const rows = document.querySelectorAll('#sortable tr');
  rows.forEach((row, index) => {
    //const kanjiCell = row.children[1].textContent.trim();
    const kanjiCell = row.children[1].getAttribute("name");
    console.log(kanjiCell);
    
    const indonesiaCell = row.children[2].textContent.trim();
    console.log(indonesiaCell)
    
    const found = originalData.find(item => item.kanji === kanjiCell);
    console.log(found.meaning);
    const fdata = found[dataName];
    if (found && fdata === indonesiaCell) {
      row.classList.add('correct');
      row.classList.remove('incorrect');
    } else {
      console.log(found);
      row.classList.add('incorrect');
      row.classList.remove('correct');
    }
  });
}

// Render Pagination
function renderPagination() {
  const paginationDiv = document.getElementById('pagination');
  const totalPages = Math.ceil(originalData.length / rowsPerPage);

  paginationDiv.innerHTML = `
    <button id="prevBtn" ${currentPage === 1 ? 'disabled' : ''}>&lt; Prev</button>
    <span> Page ${currentPage} / ${totalPages} </span>
    <button id="nextBtn" ${currentPage === totalPages ? 'disabled' : ''}>Next &gt;</button>
  `;

  document.getElementById('prevBtn').addEventListener('click', () => {
    if (currentPage > 1) {
      currentPage--;
      loadIndonesiaFromJson();
      renderPagination();
    }
    count = 0;
    sf.innerHTML = "Shuffled : OFF"
  });

  document.getElementById('nextBtn').addEventListener('click', () => {
    if (currentPage < totalPages) {
      currentPage++;
      
      loadIndonesiaFromJson();
      renderPagination();
    }
    count = 0;
    sf.innerHTML = "Shuffled : OFF"
  });
}


// Saat halaman siap
window.addEventListener('DOMContentLoaded', () => {

  
});


document.getElementById("romajiBtn").addEventListener("click",function() {
  var kanji = document.querySelectorAll("#kanji");
  ;
  
  if (i === 1) {
    romajiBtn = "Romaji : ON";
    this.textContent = romajiBtn;
    i = 0;
  }
  else{
    romajiBtn = "Romaji : OFF";
    this.textContent = romajiBtn;
    i = 1;
  }
  showRomaji = !showRomaji;
  
  
  kanji.forEach(item =>{
    var romaji = item.querySelector("#romaji")
    romaji.classList.toggle("romajiOff");
  });
})
document.getElementById("dataF").addEventListener("click", function () {
  if (j === 1) {
    dataContent = "Romaji";
    this.textContent = dataContent;
    dataName = "reading";
    j = 0;
  } else {
    dataContent = "Indonesia";
    this.textContent = dataContent;
    dataName = "meaning";
    j = 1;
  }
  if (count === 0) {
    loadIndonesiaFromJson();
  }
  else{
    shuffledID();
  }
});


document.getElementById("content").textContent = dataName === "meaning" ? "Meaning" : "Reading";
