const crypto = require("crypto");
const { isValidObjectId } = require("../middlewares/checker.middleware");

function cyrillicToLatin(text) {
  const mapping = {
    А: "A",
    а: "a",
    Б: "B",
    б: "b",
    В: "V",
    в: "v",
    Г: "G",
    г: "g",
    Д: "D",
    д: "d",
    Е: "Ye",
    е: "e",
    Ё: "Yo",
    ё: "yo",
    Ж: "J",
    ж: "j",
    З: "Z",
    з: "z",
    И: "I",
    и: "i",
    Й: "Y",
    й: "y",
    К: "K",
    к: "k",
    Қ: "Q",
    қ: "q",
    Л: "L",
    л: "l",
    М: "M",
    м: "m",
    Н: "N",
    н: "n",
    О: "O",
    о: "o",
    П: "P",
    п: "p",
    Р: "R",
    р: "r",
    С: "S",
    с: "s",
    Т: "T",
    т: "t",
    У: "U",
    у: "u",
    Ў: "O'",
    ў: "o'",
    Ф: "F",
    ф: "f",
    Х: "X",
    х: "x",
    Ҳ: "H",
    ҳ: "h",
    Ц: "S",
    ц: "s",
    Ч: "Ch",
    ч: "ch",
    Ш: "Sh",
    ш: "sh",
    Щ: "Sh",
    щ: "sh",
    Ъ: "'",
    ъ: "'",
    Ы: "I",
    ы: "i",
    Ь: "",
    ь: "",
    Э: "E",
    э: "e",
    Ю: "Yu",
    ю: "yu",
    Я: "Ya",
    я: "ya",
    Ғ: "G'",
    ғ: "g'",
  };

  return text.replace(/.{1}/g, function (char) {
    return mapping[char] !== undefined ? mapping[char] : char;
  });
}

function capitalizeWords(str) {
  return str
    .toLowerCase()
    .split(" ")
    .map((word) => word.charAt(0).toUpperCase() + word.slice(1))
    .join(" ");
}

function generatePrefix(length = 2) {
  const letters = "ABCDEFGHIJKLMNOPQRSTUVWXYZ";
  let result = "";
  for (let i = 0; i < length; i++) {
    result += letters[Math.floor(Math.random() * letters.length)];
  }
  return result;
}

function generateSerialNumber() {
  return Math.floor(100000 + Math.random() * 900000);
}

function parseSeriaFromFilename(filename) {
  return filename.slice(0, 2) + " " + filename.slice(2);
}

function allowedMarketRole(role) {
  const allowedRoles = ["manager", "marketleader", "bookkeeper"];
  return allowedRoles.includes(role);
}

// Viloyat hodimlari
function allowedProvinceRole(role) {
  const allowedRoles = [
    "proleader", //viloyat hokimi
    "taxleader", //viloyat soliq
    "promarketleader", //viloyat bozor rahbari
  ];
  return allowedRoles.includes(role);
}

// Tuman/Shahar
function allowedRegionRole(role) {
  const allowedRoles = [
    "regmarketleader", //tuman/shahar bozor rahbari
    "regleader", //tuman/shahar hokimi
    "regtaxleader", //tuman/shahar soliq
  ];
  return allowedRoles.includes(role);
}

function generateLabelsByUnit(unit, referenceDate) {
  if (unit === "hour") {
    return Array.from({ length: 24 }, (_, i) => i.toString().padStart(2, "0"));
  }

  if (unit === "day") {
    const m = moment(referenceDate, "YYYY-MM");
    const daysInMonth = m.daysInMonth();
    return Array.from({ length: daysInMonth }, (_, i) =>
      (i + 1).toString().padStart(2, "0")
    );
  }

  if (unit === "month") {
    return Array.from({ length: 12 }, (_, i) =>
      (i + 1).toString().padStart(2, "0")
    );
  }

  throw new Error("Invalid unit for labels");
}

const safeParse = (value) => {
  try {
    return JSON.parse(value);
  } catch {
    return value;
  }
};

const getSignificantStack = (err) => {
  if (!err || typeof err?.stack !== "string") return err;
  const splits = err?.stack
    ?.split("\n", 3)
    ?.slice(0, 2)
    ?.map((line) => line?.trim());
  if (splits?.length > 0) {
    err.stack = splits?.join(" ");
    return err;
  }
  return err;
  // return splits?.length > 0 ? splits?.join("") : err;
};

function checkObjectIds(data, keys) {
  let collector = { valids: [], invalids: [], hasInvalid: false };

  keys.map((k) => {
    isValidObjectId(data[k])
      ? collector.valids.push(k)
      : collector.invalids.push(k);
  });

  if (collector.invalids.length > 0) {
    collector.hasInvalid = true;
  }

  return collector;
}

function pickOrDropKeys(object = {}, keys = [], options = { mode: 1 }) {
  if (!object || Object.entries(object).length === 0) return object;
  if (keys.length === 0) return object;
  const { mode } = options;
  // mode: 1 > include, 2 > exclude
  const relevantObject = object?._doc || object;

  return Object.fromEntries(
    Object.entries(relevantObject).filter(([key]) =>
      mode == 1 ? keys.includes(key) : !keys.includes(key)
    )
  );
}

function secondsToWholeMinutes(seconds) {
  return Math.floor(seconds / 60);
}

function generateRandomNDigits(n) {
  if (n <= 0) throw new Error("Number of digits must be positive");
  const min = 10 ** (n - 1);
  const max = 10 ** n;
  return crypto.randomInt(min, max);
}

module.exports = {
  cyrillicToLatin,
  capitalizeWords,
  generatePrefix,
  generateSerialNumber,
  parseSeriaFromFilename,
  allowedMarketRole,
  allowedProvinceRole,
  allowedRegionRole,
  generateLabelsByUnit,
  safeParse,
  getSignificantStack,
  checkObjectIds,
  pickOrDropKeys,
  secondsToWholeMinutes,
  generateRandomNDigits,
};
