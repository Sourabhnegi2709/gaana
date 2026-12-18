const COMMON_WORDS = {
  mr: "श्री",
  mrs: "श्रीमती",
  ms: "सुश्री",
  smt: "श्रीमती",
  shri: "श्री",
  shree: "श्री",
  rahul: "राहुल",
  raj: "राज",
  rakesh: "राकेश",
  rohit: "रोहित",
  amit: "अमित",
  ankit: "अंकित",
  aakash: "आकाश",
  akash: "आकाश",
  ramesh: "रमेश",
  suresh: "सुरेश",
  mahesh: "महेश",
  rajesh: "राजेश",
  pradeep: "प्रदीप",
  deepak: "दीपक",
  sourabh: "सौरभ",
  saurabh: "सौरभ",
  sharma: "शर्मा",
  verma: "वर्मा",
  singh: "सिंह",
  joshi: "जोशी",
  gupta: "गुप्ता",
  kumar: "कुमार",
  mishra: "मिश्रा",
  pandey: "पांडे",
  negi: "नेगी",
  rawat: "रावत",
  chauhan: "चौहान",
  thakur: "ठाकुर",
  bisht: "बिष्ट",
  bhatt: "भट्ट",
  agarwal: "अग्रवाल",
  saxena: "सक्सेना",
  kapoor: "कपूर",
  yadav: "यादव",
  neha: "नेहा",
  priya: "प्रिया",
  shalini: "शालिनी",
};

const VOWELS = [
  ["aa", "आ", "ा"],
  ["ii", "ई", "ी"],
  ["ee", "ई", "ी"],
  ["uu", "ऊ", "ू"],
  ["oo", "ऊ", "ू"],
  ["ai", "ऐ", "ै"],
  ["au", "औ", "ौ"],
  ["ri", "ऋ", "ृ"],
  ["a", "अ", ""],
  ["i", "इ", "ि"],
  ["u", "उ", "ु"],
  ["e", "ए", "े"],
  ["o", "ओ", "ो"],
];

const CONSONANTS = [
  ["ksh", "क्ष"],
  ["chh", "छ"],
  ["kh", "ख"],
  ["gh", "घ"],
  ["ch", "च"],
  ["jh", "झ"],
  ["th", "थ"],
  ["dh", "ध"],
  ["ph", "फ"],
  ["bh", "भ"],
  ["sh", "श"],
  ["ny", "ञ"],
  ["ng", "ङ"],
  ["k", "क"],
  ["g", "ग"],
  ["c", "क"],
  ["j", "ज"],
  ["t", "त"],
  ["d", "द"],
  ["n", "न"],
  ["p", "प"],
  ["b", "ब"],
  ["m", "म"],
  ["y", "य"],
  ["r", "र"],
  ["l", "ल"],
  ["v", "व"],
  ["w", "व"],
  ["s", "स"],
  ["h", "ह"],
  ["f", "फ़"],
  ["q", "क"],
  ["z", "ज़"],
  ["x", "क्स"],
];

function transliterateWord(word) {
  const known = COMMON_WORDS[word.toLowerCase()];
  if (known) return known;

  let output = "";
  let pendingConsonant = "";
  let index = 0;

  while (index < word.length) {
    const remaining = word.slice(index).toLowerCase();
    const vowel = VOWELS.find(([spelling]) => remaining.startsWith(spelling));
    if (vowel) {
      const [spelling, standalone, matra] = vowel;
      if (pendingConsonant) {
        const isFinalA = spelling === "a" && index + spelling.length === word.length;
        output += pendingConsonant + (isFinalA ? "ा" : matra);
        pendingConsonant = "";
      } else {
        output += standalone;
      }
      index += spelling.length;
      continue;
    }

    const consonant = CONSONANTS.find(([spelling]) => remaining.startsWith(spelling));
    if (!consonant) {
      if (pendingConsonant) output += pendingConsonant;
      pendingConsonant = "";
      output += word[index];
      index += 1;
      continue;
    }

    if (pendingConsonant) output += `${pendingConsonant}्`;
    pendingConsonant = consonant[1];
    index += consonant[0].length;
  }

  return output + pendingConsonant;
}

export function toHindiName(name = "") {
  return String(name).replace(/[A-Za-z]+/g, transliterateWord);
}
