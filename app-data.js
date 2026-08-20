// Default seed data — used only the first time the app runs.
// After that, everything lives in localStorage and is fully editable from the Manage tab.
const DEFAULT_APP_DATA = {
  "institute": "Govt. Engineering College",
  "activeTerminal": "btech",
  "activeYear": "y1",
  "activeSection": "A",
  "terminals": {
    "btech": {
      "id": "btech",
      "name": "BTECH",
      "branches": [
        "CSE",
        "CE",
        "EE",
        "ME"
      ],
      "years": {
        "y1": {
          "id": "y1",
          "name": "Year 1",
          "sections": {
            "A": {
              "id": "A",
              "name": "A",
              "students": [
                {
                  "roll": 1,
                  "branch": "CSE",
                  "name": "Aaryan Singh"
                },
                {
                  "roll": 2,
                  "branch": "CSE",
                  "name": "Abhishek Saini"
                },
                {
                  "roll": 3,
                  "branch": "CSE",
                  "name": "Abhishesh Sonkar"
                },
                {
                  "roll": 4,
                  "branch": "CSE",
                  "name": "Adarsh Kumar Singh"
                },
                {
                  "roll": 5,
                  "branch": "CSE",
                  "name": "Aditya Rajput"
                },
                {
                  "roll": 6,
                  "branch": "CSE",
                  "name": "Afiya Naaz"
                },
                {
                  "roll": 7,
                  "branch": "CSE",
                  "name": "Aman Singh"
                },
                {
                  "roll": 8,
                  "branch": "CSE",
                  "name": "Ananya"
                },
                {
                  "roll": 9,
                  "branch": "CSE",
                  "name": "Aniruddh"
                },
                {
                  "roll": 10,
                  "branch": "CSE",
                  "name": "Anisha Seth"
                },
                {
                  "roll": 11,
                  "branch": "CSE",
                  "name": "Anjali"
                },
                {
                  "roll": 12,
                  "branch": "CSE",
                  "name": "Ankush"
                },
                {
                  "roll": 13,
                  "branch": "CSE",
                  "name": "Anshik Shukla"
                },
                {
                  "roll": 14,
                  "branch": "CSE",
                  "name": "Anshika"
                },
                {
                  "roll": 15,
                  "branch": "CSE",
                  "name": "Anshu Kumar"
                },
                {
                  "roll": 16,
                  "branch": "CSE",
                  "name": "Aradhya Singh"
                },
                {
                  "roll": 17,
                  "branch": "CSE",
                  "name": "Arpit Verma"
                },
                {
                  "roll": 18,
                  "branch": "CSE",
                  "name": "Ashutosh Kumar"
                },
                {
                  "roll": 19,
                  "branch": "CSE",
                  "name": "Astha Singh"
                },
                {
                  "roll": 20,
                  "branch": "CSE",
                  "name": "Ausaaf Hannan"
                },
                {
                  "roll": 21,
                  "branch": "CSE",
                  "name": "Deepak Kumar"
                },
                {
                  "roll": 22,
                  "branch": "CSE",
                  "name": "Deepali Vishhwakarma"
                },
                {
                  "roll": 23,
                  "branch": "CSE",
                  "name": "Deepanshu"
                },
                {
                  "roll": 24,
                  "branch": "CSE",
                  "name": "Deepanshu Yadav"
                },
                {
                  "roll": 25,
                  "branch": "CSE",
                  "name": "Disha Rajpoot"
                },
                {
                  "roll": 26,
                  "branch": "CSE",
                  "name": "Gahana Singh"
                },
                {
                  "roll": 27,
                  "branch": "CSE",
                  "name": "Gahna Gupta"
                },
                {
                  "roll": 28,
                  "branch": "CSE",
                  "name": "Harshit Singh"
                },
                {
                  "roll": 29,
                  "branch": "CSE",
                  "name": "Himanshu"
                },
                {
                  "roll": 30,
                  "branch": "CSE",
                  "name": "Manish Kumar"
                },
                {
                  "roll": 31,
                  "branch": "CSE",
                  "name": "Mayank Ravat"
                },
                {
                  "roll": 32,
                  "branch": "CSE",
                  "name": "Meenakshi Yadav"
                },
                {
                  "roll": 33,
                  "branch": "CSE",
                  "name": "Mo Owais Khan"
                },
                {
                  "roll": 34,
                  "branch": "CSE",
                  "name": "Naved Khan"
                },
                {
                  "roll": 35,
                  "branch": "CSE",
                  "name": "Navya Yadav"
                },
                {
                  "roll": 36,
                  "branch": "CSE",
                  "name": "Nitya Dwivedi"
                },
                {
                  "roll": 37,
                  "branch": "CSE",
                  "name": "Palak Shukla"
                },
                {
                  "roll": 38,
                  "branch": "CSE",
                  "name": "Prakhar Singh"
                },
                {
                  "roll": 39,
                  "branch": "CSE",
                  "name": "Rajveer Singh"
                },
                {
                  "roll": 40,
                  "branch": "CSE",
                  "name": "Ravi"
                },
                {
                  "roll": 41,
                  "branch": "CSE",
                  "name": "Riddhima Chauhan"
                },
                {
                  "roll": 42,
                  "branch": "CSE",
                  "name": "Rohit Yadav"
                },
                {
                  "roll": 43,
                  "branch": "CSE",
                  "name": "Sai Prakash"
                },
                {
                  "roll": 44,
                  "branch": "CSE",
                  "name": "Samarjeet Singh"
                },
                {
                  "roll": 45,
                  "branch": "CSE",
                  "name": "Saniya Khan"
                },
                {
                  "roll": 46,
                  "branch": "CSE",
                  "name": "Saurabh Kumar"
                },
                {
                  "roll": 47,
                  "branch": "CSE",
                  "name": "Shalini Gautam"
                },
                {
                  "roll": 48,
                  "branch": "CSE",
                  "name": "Shivam Kumar"
                },
                {
                  "roll": 49,
                  "branch": "CSE",
                  "name": "Shivani"
                },
                {
                  "roll": 50,
                  "branch": "CSE",
                  "name": "Shreyansh Mishra"
                },
                {
                  "roll": 51,
                  "branch": "CSE",
                  "name": "Siddhant Verma"
                },
                {
                  "roll": 52,
                  "branch": "CSE",
                  "name": "Sneha Srivastava"
                },
                {
                  "roll": 53,
                  "branch": "CSE",
                  "name": "Suraj Yadav"
                },
                {
                  "roll": 54,
                  "branch": "CSE",
                  "name": "Sushant Singh Chauhan"
                },
                {
                  "roll": 55,
                  "branch": "CSE",
                  "name": "Tanya Verma"
                },
                {
                  "roll": 56,
                  "branch": "CSE",
                  "name": "Urvashi Mohan"
                },
                {
                  "roll": 57,
                  "branch": "CSE",
                  "name": "Vansh Sharma"
                },
                {
                  "roll": 58,
                  "branch": "CSE",
                  "name": "Vinnet Singh"
                },
                {
                  "roll": 59,
                  "branch": "CSE",
                  "name": "Zohar Meraj"
                },
                {
                  "roll": 60,
                  "branch": "CSE",
                  "name": "Zubariya Husain"
                }
              ]
            },
            "B": {
              "id": "B",
              "name": "B",
              "students": [
                {
                  "roll": 1,
                  "branch": "CSE",
                  "name": "Adarsh Bajpai"
                },
                {
                  "roll": 2,
                  "branch": "CSE",
                  "name": "Aditya Pal"
                },
                {
                  "roll": 3,
                  "branch": "CSE",
                  "name": "Ajeet Patel"
                },
                {
                  "roll": 4,
                  "branch": "CSE",
                  "name": "Akarsh Bajpei"
                },
                {
                  "roll": 5,
                  "branch": "CSE",
                  "name": "Anmol Mishra"
                },
                {
                  "roll": 6,
                  "branch": "CSE",
                  "name": "Ansh Yadav"
                },
                {
                  "roll": 7,
                  "branch": "CSE",
                  "name": "Areeba Sidddiqui"
                },
                {
                  "roll": 8,
                  "branch": "CSE",
                  "name": "Ashutosh Mahakud"
                },
                {
                  "roll": 9,
                  "branch": "CSE",
                  "name": "Avinash"
                },
                {
                  "roll": 10,
                  "branch": "CSE",
                  "name": "Ayush Sharma"
                },
                {
                  "roll": 11,
                  "branch": "CSE",
                  "name": "Ayushmaan Sharma"
                },
                {
                  "roll": 12,
                  "branch": "CSE",
                  "name": "Ayushman"
                },
                {
                  "roll": 13,
                  "branch": "CSE",
                  "name": "Dakshi Pandey"
                },
                {
                  "roll": 14,
                  "branch": "CSE",
                  "name": "Devansh Pandey"
                },
                {
                  "roll": 15,
                  "branch": "CSE",
                  "name": "Gaurang Tiwari"
                },
                {
                  "roll": 16,
                  "branch": "CSE",
                  "name": "Hari Om Mishra"
                },
                {
                  "roll": 17,
                  "branch": "CSE",
                  "name": "Himanshi Singh"
                },
                {
                  "roll": 18,
                  "branch": "CSE",
                  "name": "Janvi Gupta"
                },
                {
                  "roll": 19,
                  "branch": "CSE",
                  "name": "Kaushal Goyal"
                },
                {
                  "roll": 20,
                  "branch": "CSE",
                  "name": "Kavya Bajpai"
                },
                {
                  "roll": 21,
                  "branch": "CSE",
                  "name": "Maaz"
                },
                {
                  "roll": 22,
                  "branch": "CSE",
                  "name": "Mansoob Khan"
                },
                {
                  "roll": 23,
                  "branch": "CSE",
                  "name": "Mo. Shoaib"
                },
                {
                  "roll": 24,
                  "branch": "CSE",
                  "name": "Muskan Nishad"
                },
                {
                  "roll": 25,
                  "branch": "CSE",
                  "name": "Nandani Singh"
                },
                {
                  "roll": 26,
                  "branch": "CSE",
                  "name": "Palak Singh"
                },
                {
                  "roll": 27,
                  "branch": "CSE",
                  "name": "Prakhar Tiwari"
                },
                {
                  "roll": 28,
                  "branch": "CSE",
                  "name": "Priyam Kushwaha"
                },
                {
                  "roll": 29,
                  "branch": "CSE",
                  "name": "Shobhit Kumar"
                },
                {
                  "roll": 30,
                  "branch": "CSE",
                  "name": "Utkarsh Gupta"
                },
                {
                  "roll": 31,
                  "branch": "CE",
                  "name": "Mohit Prajapati"
                },
                {
                  "roll": 32,
                  "branch": "CE",
                  "name": "Murshid Abbas"
                },
                {
                  "roll": 33,
                  "branch": "CE",
                  "name": "Shani Yadav"
                },
                {
                  "roll": 34,
                  "branch": "CE",
                  "name": "Shivank Rathore"
                },
                {
                  "roll": 35,
                  "branch": "CE",
                  "name": "Viraj Pandey"
                },
                {
                  "roll": 36,
                  "branch": "EE",
                  "name": "Aman Ray"
                },
                {
                  "roll": 37,
                  "branch": "EE",
                  "name": "Deepak Kumar Yadav"
                },
                {
                  "roll": 38,
                  "branch": "EE",
                  "name": "Prashant Gautam"
                },
                {
                  "roll": 39,
                  "branch": "EE",
                  "name": "Priyal"
                },
                {
                  "roll": 40,
                  "branch": "EE",
                  "name": "Ranveer Bhardwaj"
                },
                {
                  "roll": 41,
                  "branch": "ME",
                  "name": "Abhay Tiwari"
                },
                {
                  "roll": 42,
                  "branch": "ME",
                  "name": "Ansh Mishra"
                },
                {
                  "roll": 43,
                  "branch": "ME",
                  "name": "Ayush Patel"
                },
                {
                  "roll": 44,
                  "branch": "ME",
                  "name": "Darshan"
                },
                {
                  "roll": 45,
                  "branch": "ME",
                  "name": "Kajal"
                },
                {
                  "roll": 46,
                  "branch": "ME",
                  "name": "Pranshu Sachan"
                },
                {
                  "roll": 47,
                  "branch": "ME",
                  "name": "Shagun"
                },
                {
                  "roll": 48,
                  "branch": "ME",
                  "name": "Shivanki"
                },
                {
                  "roll": 49,
                  "branch": "ME",
                  "name": "Siddharth Verma"
                },
                {
                  "roll": 50,
                  "branch": "ME",
                  "name": "Vishal Patel"
                }
              ]
            }
          }
        }
      }
    },
    "mba": {
      "id": "mba",
      "name": "MBA",
      "branches": [],
      "years": {}
    },
    "bba": {
      "id": "bba",
      "name": "BBA",
      "branches": [],
      "years": {}
    },
    "bca": {
      "id": "bca",
      "name": "BCA",
      "branches": [],
      "years": {}
    }
  }
};

// ---- Storage layer ----
const APP_DATA_KEY = 'attendance-app-data-v1';

function loadAppData(){
  try{
    const raw = localStorage.getItem(APP_DATA_KEY);
    if(raw) return JSON.parse(raw);
  }catch(e){}
  const fresh = JSON.parse(JSON.stringify(DEFAULT_APP_DATA));
  localStorage.setItem(APP_DATA_KEY, JSON.stringify(fresh));
  return fresh;
}

function saveAppData(data){
  localStorage.setItem(APP_DATA_KEY, JSON.stringify(data));
}

// One-time migration: old flat "attendance:A:2026-08-15" keys (from before departments/years
// existed) get moved under the seeded BTECH / Year 1 terminal so nothing saved earlier is lost.
function migrateOldAttendanceKeys(){
  const oldKeyPattern = /^attendance:([AB]):(\d{4}-\d{2}-\d{2})$/;
  Object.keys(localStorage).forEach(k => {
    const match = k.match(oldKeyPattern);
    if(!match) return;
    const [, section, date] = match;
    const newKey = `attendance:btech:y1:${section}:${date}`;
    if(!localStorage.getItem(newKey)){
      const raw = localStorage.getItem(k);
      try{
        const rec = JSON.parse(raw);
        rec.terminal = 'btech';
        rec.year = 'y1';
        localStorage.setItem(newKey, JSON.stringify(rec));
      }catch(e){}
    }
    localStorage.removeItem(k);
  });
}

// ---- Convenience accessors ----
function getTerminal(data, terminalId){ return data.terminals[terminalId]; }
function getYear(data, terminalId, yearId){
  const t = getTerminal(data, terminalId);
  return t && t.years ? t.years[yearId] : undefined;
}
function getSection(data, terminalId, yearId, sectionId){
  const y = getYear(data, terminalId, yearId);
  return y && y.sections ? y.sections[sectionId] : undefined;
}
function getBranches(data, terminalId){
  const t = getTerminal(data, terminalId);
  return t ? t.branches : [];
}
function terminalIds(data){ return Object.keys(data.terminals); }
function yearIds(data, terminalId){
  const t = getTerminal(data, terminalId);
  return t && t.years ? Object.keys(t.years) : [];
}
function sectionIds(data, terminalId, yearId){
  const y = getYear(data, terminalId, yearId);
  return y && y.sections ? Object.keys(y.sections) : [];
}
function slugify(name){
  return name.trim().toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/(^-|-$)/g, '') || ('id' + Date.now());
}
function uniqueId(existingIds, base){
  let id = base, n = 2;
  while(existingIds.includes(id)){ id = `${base}-${n}`; n++; }
  return id;
}