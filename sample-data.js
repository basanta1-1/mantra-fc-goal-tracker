// sample season so the app isn't empty on first visit
// teams, players and results are all made up

const SAMPLE_LEAGUE = { name: "Tokyo Nepali Futsal League", season: "2026", sponsor: "Mantra Restaurant" };

// name, short name, color, players [number, name]
const SAMPLE_TEAMS = [
  ["MANTRA FC", "MFC", "#d62839", [[1, "Dipesh Gurung"], [12, "Sanjay Lama"], [4, "Kiran Thapa"], [5, "Prakash Rai"], [6, "Bishnu Thapa"], [7, "Aarav Shrestha"], [8, "Suman Magar"], [9, "Nabin Tamang"], [10, "Bikash Karki"], [11, "Roshan KC"]]],
  ["Himalayan FC Tokyo", "HFC", "#3a86ff", [[1, "Hari Bhandari"], [12, "Mukesh Oli"], [3, "Bibek Poudel"], [4, "Saroj Adhikari"], [6, "Dev Khadka"], [7, "Anish Sherpa"], [8, "Sameer Bista"], [9, "Sujan Limbu"], [10, "Ramesh Gurung"], [11, "Pradip Rana"]]],
  ["Gorkha United", "GKU", "#2a9d8f", [[1, "Pawan Thapa Magar"], [12, "Krishna Ale"], [3, "Milan Rai"], [5, "Rohit Basnet"], [6, "Tek Bahadur Pun"], [7, "Sunil Gurung"], [8, "Rajan Tamang"], [9, "Bishal Rai"], [10, "Anup Ghale"], [11, "Sagar Limbu"]]],
  ["Everest Warriors", "EVW", "#457b9d", [[1, "Laxman Karki"], [12, "Yubraj Dahal"], [2, "Dinesh Shrestha"], [4, "Ganga Ram Chaudhary"], [6, "Sudip Joshi"], [7, "Santosh Bhattarai"], [8, "Raju Malla"], [9, "Manish Sherpa"], [10, "Ujjwal Pandey"], [11, "Sabin Koirala"]]],
  ["Kathmandu Kings", "KTK", "#e9c46a", [[1, "Arjun Maharjan"], [12, "Bipin Dangol"], [3, "Ganesh Shakya"], [5, "Rabi Manandhar"], [6, "Niraj Bajracharya"], [7, "Amit Tuladhar"], [8, "Prabin Shrestha"], [9, "Nirajan Pradhan"], [10, "Sandesh Joshi"], [11, "Kapil Amatya"]]],
  ["Lumbini Stars", "LUM", "#f4a261", [[1, "Mohan Tharu"], [12, "Ram Yadav"], [3, "Rabin Chaudhary"], [4, "Shyam Gupta"], [6, "Deepak Sah"], [7, "Kamal Acharya"], [8, "Sunil Yadav"], [9, "Bijay Neupane"], [10, "Sushil Pokharel"], [11, "Anil Mahato"]]],
  ["Sagarmatha FC", "SAG", "#8d5bd6", [[1, "Bimal Sherpa"], [12, "Tenzing Lama"], [3, "Pemba Sherpa"], [5, "Suraj Tamang"], [6, "Ngima Sherpa"], [7, "Rupesh Moktan"], [8, "Lakpa Dorje"], [9, "Ashok Ghising"], [10, "Dipak Yonjan"], [11, "Nima Tamang"]]],
  ["Annapurna FC", "ANN", "#6a994e", [[1, "Shiva Paudel"], [12, "Hem Raj Kandel"], [3, "Umesh Subedi"], [4, "Kumar Baral"], [6, "Gopal Sapkota"], [7, "Binod Gautam"], [8, "Kushal Lamichhane"], [9, "Nischal Tiwari"], [10, "Kushal Aryal"], [11, "Sanjiv Regmi"]]],
];

// date, time, home, away, home goals, away goals, events
// p = "TEAM number", g = goals, a = assists, y = yellow, r = red
const SAMPLE_MATCHES = [
  // matchday 1
  ["2026-04-05", "10:00", "MFC", "ANN", 5, 3, [{ p: "MFC 8", g: 1 }, { p: "MFC 11", g: 1 }, { p: "MFC 10", g: 1, a: 1 }, { p: "MFC 9", g: 2 }, { p: "MFC 5", a: 1 }, { p: "MFC 12", a: 1 }, { p: "MFC 6", a: 1 }, { p: "ANN 10", g: 2 }, { p: "ANN 7", a: 2 }]],
  ["2026-04-05", "11:30", "HFC", "SAG", 6, 1, [{ p: "HFC 9", g: 2 }, { p: "HFC 10", g: 2, a: 1 }, { p: "HFC 8", g: 1 }, { p: "HFC 11", a: 1 }, { p: "HFC 7", a: 1, y: 1 }, { p: "SAG 11", g: 1 }, { p: "SAG 7", a: 1 }, { p: "SAG 3", y: 1 }]],
  ["2026-04-05", "13:00", "GKU", "LUM", 4, 2, [{ p: "GKU 9", g: 3 }, { p: "GKU 8", a: 2 }, { p: "GKU 10", g: 1 }, { p: "GKU 11", a: 1, y: 1 }, { p: "LUM 8", g: 1 }, { p: "LUM 1", a: 1 }, { p: "LUM 11", g: 1 }, { p: "LUM 7", a: 1 }]],
  ["2026-04-05", "14:30", "EVW", "KTK", 1, 3, [{ p: "EVW 8", g: 1 }, { p: "EVW 11", a: 1 }, { p: "EVW 6", y: 1 }, { p: "EVW 4", y: 1 }, { p: "KTK 9", g: 1 }, { p: "KTK 5", a: 1 }, { p: "KTK 11", g: 1 }, { p: "KTK 10", a: 1 }, { p: "KTK 8", g: 1 }]],
  // matchday 2
  ["2026-04-19", "10:00", "SAG", "MFC", 1, 2, [{ p: "SAG 8", g: 1 }, { p: "SAG 3", y: 1 }, { p: "MFC 11", g: 1 }, { p: "MFC 6", g: 1, a: 1 }, { p: "MFC 5", a: 1 }]],
  ["2026-04-19", "11:30", "LUM", "ANN", 5, 0, [{ p: "LUM 9", g: 1 }, { p: "LUM 6", g: 1 }, { p: "LUM 11", g: 1, a: 1 }, { p: "LUM 4", a: 1, y: 1 }, { p: "LUM 8", g: 1 }, { p: "LUM 3", g: 1 }, { p: "LUM 7", a: 1 }, { p: "ANN 7", y: 1 }, { p: "ANN 10", y: 1 }]],
  ["2026-04-19", "13:00", "KTK", "HFC", 6, 1, [{ p: "KTK 11", g: 1 }, { p: "KTK 3", g: 2, a: 1 }, { p: "KTK 8", g: 2, a: 1 }, { p: "KTK 10", a: 1 }, { p: "KTK 9", g: 1 }, { p: "KTK 1", y: 1 }, { p: "HFC 9", g: 1 }]],
  ["2026-04-19", "14:30", "EVW", "GKU", 2, 3, [{ p: "EVW 11", g: 1, a: 1 }, { p: "EVW 10", a: 1 }, { p: "EVW 9", g: 1 }, { p: "GKU 10", g: 2 }, { p: "GKU 5", a: 1 }, { p: "GKU 11", a: 1, y: 1 }, { p: "GKU 8", g: 1 }, { p: "GKU 9", a: 1 }]],
  // matchday 3
  ["2026-05-03", "10:00", "MFC", "LUM", 2, 3, [{ p: "MFC 6", g: 1 }, { p: "MFC 8", a: 1 }, { p: "MFC 10", g: 1 }, { p: "LUM 7", g: 1 }, { p: "LUM 10", a: 1, y: 1 }, { p: "LUM 11", g: 2 }, { p: "LUM 6", a: 1 }]],
  ["2026-05-03", "11:30", "SAG", "KTK", 4, 4, [{ p: "SAG 10", g: 1 }, { p: "SAG 5", a: 1 }, { p: "SAG 9", g: 1 }, { p: "SAG 11", g: 1 }, { p: "SAG 8", y: 1 }, { p: "SAG 1", r: 1 }, { p: "KTK 9", g: 1 }, { p: "KTK 10", g: 1 }, { p: "KTK 5", a: 1 }, { p: "KTK 11", g: 1 }, { p: "KTK 3", a: 1 }, { p: "KTK 8", g: 1 }]],
  ["2026-05-03", "13:00", "ANN", "EVW", 5, 5, [{ p: "ANN 11", g: 2, a: 1 }, { p: "ANN 10", g: 1 }, { p: "ANN 9", g: 2, a: 1 }, { p: "ANN 7", a: 2 }, { p: "EVW 4", g: 1 }, { p: "EVW 2", g: 1, r: 1 }, { p: "EVW 8", g: 1, a: 1 }, { p: "EVW 7", g: 1 }, { p: "EVW 9", g: 1 }]],
  ["2026-05-03", "14:30", "HFC", "GKU", 5, 2, [{ p: "HFC 9", g: 3 }, { p: "HFC 8", a: 1 }, { p: "HFC 10", a: 1 }, { p: "HFC 6", g: 1, y: 1 }, { p: "HFC 11", g: 1 }, { p: "GKU 9", g: 1 }, { p: "GKU 11", g: 1 }, { p: "GKU 8", a: 1 }]],
  // matchday 4
  ["2026-05-17", "10:00", "KTK", "MFC", 1, 3, [{ p: "KTK 11", g: 1 }, { p: "KTK 10", a: 1 }, { p: "MFC 9", g: 2 }, { p: "MFC 10", g: 1, a: 1 }, { p: "MFC 11", a: 1 }, { p: "MFC 8", a: 1, y: 1 }, { p: "MFC 7", y: 1 }]],
  ["2026-05-17", "11:30", "EVW", "LUM", 1, 2, [{ p: "EVW 10", g: 1 }, { p: "LUM 10", g: 1 }, { p: "LUM 9", g: 1 }, { p: "LUM 11", a: 1 }, { p: "LUM 6", y: 1 }]],
  ["2026-05-17", "13:00", "GKU", "SAG", 2, 4, [{ p: "GKU 6", g: 1 }, { p: "GKU 9", g: 1 }, { p: "GKU 10", a: 1 }, { p: "GKU 8", y: 1 }, { p: "SAG 10", g: 2 }, { p: "SAG 7", g: 1, a: 1 }, { p: "SAG 8", g: 1 }, { p: "SAG 9", a: 1 }, { p: "SAG 5", a: 1 }]],
  ["2026-05-17", "14:30", "HFC", "ANN", 4, 3, [{ p: "HFC 9", g: 1 }, { p: "HFC 6", g: 1, a: 1 }, { p: "HFC 8", g: 1 }, { p: "HFC 11", a: 2 }, { p: "HFC 10", g: 1 }, { p: "HFC 7", a: 1 }, { p: "HFC 3", y: 1 }, { p: "ANN 3", g: 1 }, { p: "ANN 6", a: 2 }, { p: "ANN 8", g: 2 }]],
  // matchday 5
  ["2026-05-31", "10:00", "MFC", "EVW", 4, 0, [{ p: "MFC 11", g: 1 }, { p: "MFC 6", a: 1 }, { p: "MFC 10", g: 1 }, { p: "MFC 4", g: 1 }]],
  ["2026-05-31", "11:30", "KTK", "GKU", 6, 2, [{ p: "KTK 8", g: 2, a: 3 }, { p: "KTK 3", g: 1, a: 1 }, { p: "KTK 11", g: 2 }, { p: "KTK 5", a: 1 }, { p: "KTK 6", g: 1 }, { p: "KTK 10", a: 1 }, { p: "GKU 7", g: 1 }, { p: "GKU 11", a: 1 }, { p: "GKU 10", g: 1 }, { p: "GKU 1", y: 1 }]],
  ["2026-05-31", "13:00", "LUM", "HFC", 2, 2, [{ p: "LUM 7", g: 1 }, { p: "LUM 10", a: 1 }, { p: "LUM 4", g: 1 }, { p: "HFC 4", g: 1 }, { p: "HFC 11", g: 1, a: 1 }]],
  ["2026-05-31", "14:30", "SAG", "ANN", 1, 1, [{ p: "SAG 10", g: 1 }, { p: "SAG 5", a: 1 }, { p: "SAG 9", y: 1 }, { p: "SAG 6", y: 1 }, { p: "ANN 9", g: 1 }, { p: "ANN 6", y: 1 }, { p: "ANN 4", y: 1 }]],
  // matchday 6
  ["2026-06-14", "10:00", "GKU", "MFC", 1, 2, [{ p: "GKU 10", g: 1 }, { p: "GKU 11", a: 1 }, { p: "MFC 8", g: 2 }, { p: "MFC 9", a: 1 }, { p: "MFC 10", a: 1 }]],
  ["2026-06-14", "11:30", "HFC", "EVW", 5, 4, [{ p: "HFC 9", g: 1, a: 1 }, { p: "HFC 8", g: 2, a: 1 }, { p: "HFC 7", g: 1, y: 1 }, { p: "HFC 11", a: 1 }, { p: "HFC 3", g: 1 }, { p: "EVW 11", g: 2, y: 1 }, { p: "EVW 9", a: 1 }, { p: "EVW 7", g: 1, a: 1 }, { p: "EVW 10", g: 1 }]],
  ["2026-06-14", "13:00", "ANN", "KTK", 3, 6, [{ p: "ANN 7", g: 2, a: 1 }, { p: "ANN 9", g: 1 }, { p: "KTK 9", g: 2, a: 1 }, { p: "KTK 6", a: 1 }, { p: "KTK 11", g: 2 }, { p: "KTK 5", g: 1 }, { p: "KTK 10", g: 1, a: 1 }, { p: "KTK 8", a: 1 }, { p: "KTK 7", y: 1 }]],
  ["2026-06-14", "14:30", "SAG", "LUM", 1, 6, [{ p: "SAG 11", g: 1 }, { p: "SAG 9", a: 1 }, { p: "LUM 9", g: 2 }, { p: "LUM 10", g: 1, a: 1 }, { p: "LUM 8", g: 1, a: 1, y: 1 }, { p: "LUM 7", a: 2 }, { p: "LUM 11", g: 1 }]],
  // matchday 7
  ["2026-06-28", "10:00", "MFC", "HFC", 0, 4, [{ p: "HFC 10", g: 1 }, { p: "HFC 6", g: 1 }, { p: "HFC 8", g: 1, a: 1 }, { p: "HFC 3", a: 1 }, { p: "HFC 4", g: 1 }]],
  ["2026-06-28", "11:30", "GKU", "ANN", 2, 5, [{ p: "GKU 9", g: 2 }, { p: "GKU 11", a: 1 }, { p: "GKU 6", a: 1 }, { p: "ANN 11", g: 3 }, { p: "ANN 7", g: 1, a: 1 }, { p: "ANN 8", a: 1, y: 1 }, { p: "ANN 6", a: 1 }, { p: "ANN 1", y: 1 }]],
  ["2026-06-28", "13:00", "EVW", "SAG", 2, 2, [{ p: "EVW 8", g: 1 }, { p: "EVW 9", g: 1 }, { p: "EVW 4", a: 1 }, { p: "EVW 10", y: 1 }, { p: "EVW 2", y: 1 }, { p: "SAG 11", g: 2 }, { p: "SAG 5", a: 1 }, { p: "SAG 7", y: 1 }]],
  ["2026-06-28", "14:30", "KTK", "LUM", 5, 4, [{ p: "KTK 11", g: 3, a: 1 }, { p: "KTK 8", g: 1, a: 1 }, { p: "KTK 10", a: 1 }, { p: "KTK 9", g: 1, a: 1 }, { p: "KTK 7", y: 1 }, { p: "LUM 6", g: 1 }, { p: "LUM 4", a: 1, r: 1 }, { p: "LUM 8", g: 1, a: 1 }, { p: "LUM 11", g: 1 }]],
  // matchday 8
  ["2026-07-12", "10:00", "ANN", "MFC", 1, 8, [{ p: "ANN 4", g: 1 }, { p: "ANN 3", y: 1 }, { p: "MFC 8", g: 1 }, { p: "MFC 9", g: 2, a: 1 }, { p: "MFC 11", g: 4, a: 2 }, { p: "MFC 7", g: 1 }, { p: "MFC 5", a: 1 }, { p: "MFC 10", a: 2 }]],
  ["2026-07-12", "11:30", "SAG", "HFC", 1, 3, [{ p: "SAG 11", g: 1 }, { p: "SAG 3", a: 1 }, { p: "HFC 11", g: 1 }, { p: "HFC 9", g: 1, a: 1 }, { p: "HFC 6", g: 1, a: 1 }, { p: "HFC 10", a: 1, y: 1 }, { p: "HFC 7", y: 1 }]],
  ["2026-07-12", "13:00", "LUM", "GKU", 2, 1, [{ p: "LUM 4", g: 1 }, { p: "LUM 11", a: 2 }, { p: "LUM 8", g: 1 }, { p: "GKU 9", g: 1 }, { p: "GKU 1", a: 1, y: 1 }, { p: "GKU 10", y: 1 }, { p: "GKU 8", r: 1 }]],
  ["2026-07-12", "14:30", "KTK", "EVW", 0, 2, [{ p: "KTK 7", r: 1 }, { p: "EVW 6", g: 1 }, { p: "EVW 10", a: 1 }, { p: "EVW 4", y: 1 }]],
  // matchday 9
  ["2026-07-26", "10:00", "MFC", "SAG", 3, 3, [{ p: "MFC 5", g: 1 }, { p: "MFC 7", a: 1 }, { p: "MFC 11", g: 1, y: 1 }, { p: "MFC 9", a: 1 }, { p: "MFC 10", g: 1 }, { p: "SAG 10", g: 2, a: 1 }, { p: "SAG 8", a: 1 }, { p: "SAG 9", g: 1 }, { p: "SAG 5", y: 1 }]],
  ["2026-07-26", "11:30", "ANN", "LUM", 0, 4, [{ p: "ANN 11", y: 1 }, { p: "LUM 10", g: 1, a: 1 }, { p: "LUM 7", g: 1 }, { p: "LUM 11", g: 1, a: 1 }, { p: "LUM 8", g: 1 }]],
  ["2026-07-26", "13:00", "HFC", "KTK", 5, 1, [{ p: "HFC 11", g: 4 }, { p: "HFC 7", a: 2 }, { p: "HFC 10", g: 1 }, { p: "KTK 9", g: 1 }, { p: "KTK 7", y: 1 }]],
  ["2026-07-26", "14:30", "GKU", "EVW", 3, 1, [{ p: "GKU 7", g: 1 }, { p: "GKU 5", g: 1 }, { p: "GKU 8", a: 1 }, { p: "EVW 11", g: 1 }, { p: "EVW 10", a: 1 }, { p: "EVW 7", y: 1 }]],
  // matchday 10
  ["2026-09-06", "10:00", "LUM", "MFC", 2, 2, [{ p: "LUM 10", g: 1 }, { p: "LUM 9", a: 1 }, { p: "LUM 7", g: 1 }, { p: "LUM 6", a: 1 }, { p: "MFC 11", g: 2 }, { p: "MFC 10", a: 1 }, { p: "MFC 4", a: 1 }]],
  ["2026-09-06", "11:30", "KTK", "SAG", 2, 3, [{ p: "KTK 10", g: 1 }, { p: "KTK 11", g: 1 }, { p: "KTK 7", a: 1 }, { p: "SAG 10", g: 1 }, { p: "SAG 8", g: 1, a: 1 }, { p: "SAG 9", a: 1 }, { p: "SAG 11", g: 1 }, { p: "SAG 5", a: 1 }]],
  ["2026-09-06", "13:00", "EVW", "ANN", 4, 5, [{ p: "EVW 11", g: 1 }, { p: "EVW 6", g: 1 }, { p: "EVW 4", g: 1, a: 1 }, { p: "EVW 9", g: 1 }, { p: "EVW 8", a: 1 }, { p: "ANN 10", g: 2 }, { p: "ANN 3", a: 1 }, { p: "ANN 11", g: 2 }, { p: "ANN 4", a: 1 }, { p: "ANN 9", g: 1 }, { p: "ANN 8", a: 1 }, { p: "ANN 6", y: 1 }]],
  ["2026-09-06", "14:30", "GKU", "HFC", 4, 2, [{ p: "GKU 3", g: 1 }, { p: "GKU 9", g: 1, a: 1 }, { p: "GKU 10", g: 1 }, { p: "GKU 7", g: 1 }, { p: "GKU 5", a: 1 }, { p: "HFC 9", g: 1 }, { p: "HFC 4", a: 1 }, { p: "HFC 11", g: 1 }, { p: "HFC 7", a: 1 }]],
  // matchday 11
  ["2026-09-20", "10:00", "MFC", "KTK", 4, 3, [{ p: "MFC 9", g: 2, a: 1 }, { p: "MFC 11", g: 1, a: 1 }, { p: "MFC 5", a: 1 }, { p: "MFC 8", g: 1 }, { p: "KTK 8", g: 1 }, { p: "KTK 10", g: 1 }, { p: "KTK 6", a: 1 }, { p: "KTK 9", g: 1 }]],
  ["2026-09-20", "11:30", "LUM", "EVW", 1, 5, [{ p: "LUM 8", g: 1 }, { p: "LUM 11", a: 1 }, { p: "LUM 4", y: 1 }, { p: "EVW 8", g: 1 }, { p: "EVW 4", g: 1, a: 1 }, { p: "EVW 10", g: 3, a: 1 }, { p: "EVW 6", a: 1 }, { p: "EVW 2", y: 1 }]],
  ["2026-09-20", "13:00", "SAG", "GKU", 2, 5, [{ p: "SAG 11", g: 1 }, { p: "SAG 7", a: 1 }, { p: "GKU 11", g: 2 }, { p: "GKU 10", g: 2 }, { p: "GKU 8", a: 1 }, { p: "GKU 3", a: 2 }, { p: "GKU 9", g: 1 }]],
  ["2026-09-20", "14:30", "ANN", "HFC", 1, 7, [{ p: "ANN 10", g: 1 }, { p: "ANN 9", a: 1 }, { p: "ANN 3", y: 1 }, { p: "HFC 11", g: 3 }, { p: "HFC 8", a: 2 }, { p: "HFC 10", g: 2 }, { p: "HFC 7", a: 1 }, { p: "HFC 9", g: 2 }, { p: "HFC 4", a: 1 }]],
  // matchday 12
  ["2026-10-04", "10:00", "EVW", "MFC", 0, 3, [{ p: "MFC 5", g: 1 }, { p: "MFC 11", g: 1, a: 1 }, { p: "MFC 10", a: 1, y: 1 }, { p: "MFC 9", y: 1, r: 1 }]],
  ["2026-10-04", "11:30", "GKU", "KTK", 1, 1, [{ p: "GKU 11", g: 1 }, { p: "GKU 6", a: 1 }, { p: "GKU 5", y: 1 }, { p: "KTK 11", g: 1 }, { p: "KTK 5", y: 1 }]],
  ["2026-10-04", "13:00", "HFC", "LUM", 6, 2, [{ p: "HFC 10", g: 2 }, { p: "HFC 8", a: 1 }, { p: "HFC 4", g: 1, y: 1 }, { p: "HFC 11", a: 1 }, { p: "HFC 3", g: 1 }, { p: "HFC 9", g: 1 }, { p: "LUM 9", g: 1 }, { p: "LUM 10", a: 1 }, { p: "LUM 7", g: 1 }]],
  ["2026-10-04", "14:30", "ANN", "SAG", 1, 2, [{ p: "ANN 8", g: 1, r: 1 }, { p: "SAG 10", g: 1 }, { p: "SAG 11", g: 1 }, { p: "SAG 8", a: 1 }, { p: "SAG 3", y: 1 }]],
  // matchday 13
  ["2026-10-18", "10:00", "MFC", "GKU", 5, 4, [{ p: "MFC 11", g: 3 }, { p: "MFC 10", a: 2 }, { p: "MFC 8", g: 1, a: 1 }, { p: "GKU 6", g: 1 }, { p: "GKU 9", a: 1 }, { p: "GKU 5", g: 1 }, { p: "GKU 11", g: 1 }, { p: "GKU 10", a: 1 }]],
  ["2026-10-18", "11:30", "EVW", "HFC", 1, 4, [{ p: "EVW 10", g: 1 }, { p: "EVW 2", a: 1 }, { p: "HFC 9", g: 2, a: 1 }, { p: "HFC 8", g: 1, a: 2 }, { p: "HFC 11", g: 1 }, { p: "HFC 10", y: 1 }]],
  ["2026-10-18", "13:00", "KTK", "ANN", 1, 1, [{ p: "KTK 11", g: 1 }, { p: "KTK 5", a: 1 }, { p: "ANN 11", g: 1 }, { p: "ANN 10", y: 1 }, { p: "ANN 1", y: 1 }]],
  ["2026-10-18", "14:30", "LUM", "SAG", 0, 0, []],
  // matchday 14
  ["2026-11-01", "10:00", "HFC", "MFC", 1, 4, [{ p: "HFC 11", g: 1 }, { p: "HFC 6", a: 1 }, { p: "HFC 8", y: 1 }, { p: "MFC 7", g: 1 }, { p: "MFC 5", a: 1, r: 1 }, { p: "MFC 10", g: 1 }, { p: "MFC 8", g: 1, a: 1 }, { p: "MFC 9", g: 1 }]],
  ["2026-11-01", "11:30", "ANN", "GKU", 1, 4, [{ p: "ANN 11", g: 1 }, { p: "GKU 10", g: 1 }, { p: "GKU 11", g: 1, y: 1 }, { p: "GKU 7", a: 1 }, { p: "GKU 8", g: 1 }, { p: "GKU 6", y: 1 }]],
  ["2026-11-01", "13:00", "SAG", "EVW", 2, 2, [{ p: "SAG 6", g: 1 }, { p: "SAG 10", a: 1 }, { p: "SAG 11", g: 1 }, { p: "EVW 10", g: 1 }, { p: "EVW 9", g: 1, a: 1 }, { p: "EVW 2", y: 1 }]],
  ["2026-11-01", "14:30", "LUM", "KTK", 2, 4, [{ p: "LUM 11", g: 2 }, { p: "LUM 6", a: 1 }, { p: "LUM 9", a: 1 }, { p: "KTK 9", g: 1 }, { p: "KTK 10", a: 2 }, { p: "KTK 11", g: 2 }, { p: "KTK 6", a: 1 }, { p: "KTK 8", g: 1 }, { p: "KTK 3", y: 1 }]],
];
