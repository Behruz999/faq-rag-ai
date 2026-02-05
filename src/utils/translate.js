const fields = ["title", "desc", "topic"];
const fallbackLang = "UZL";

function translateFields(doc, lang) {
  let hasMissingTranslation = false;

  fields.forEach((field) => {
    const value = doc?.[field];
    if (value && typeof value === "object" && !Array.isArray(value)) {
      if (value?.[lang] == null) {
        hasMissingTranslation = true;
      }
      doc[field] = value?.[lang] ?? value?.[fallbackLang];
    }
  });

  const arrayFieldMissing = translateMultilangValueArrays(
    doc,
    lang,
    fallbackLang
  );
  if (arrayFieldMissing) hasMissingTranslation = true;

  translatePopulatedFields(doc, lang, fallbackLang);

  doc.status = hasMissingTranslation;
}

function transformData(data, lang) {
  if (!data) return data;

  if (Array.isArray(data)) {
    return data.map((item) => {
      const doc = item["_doc"] ?? item;
      translateFields(doc, lang);
      return item;
    });
  } else if (typeof data === "object") {
    const doc = data["_doc"] ?? data;
    translateFields(doc, lang);
    return data;
  }

  return data;
}

function translateMultilangValueArrays(doc, lang, fallbackLang = "UZL") {
  let hasMissingTranslation = false;

  for (const [key, value] of Object.entries(doc)) {
    if (!Array.isArray(value)) continue;

    doc[key] = value.map((item) => {
      if (!item || typeof item !== "object") return item;

      const newItem = { ...(item["_doc"] ?? item) };
      if (typeof newItem === "object") {
        const doc = newItem["_doc"] ?? newItem;
        translateFields(doc, lang, fallbackLang);
        return newItem;
      }

      return newItem;
    });
  }

  return hasMissingTranslation;
}

function translatePopulatedFields(
  doc,
  lang,
  fallbackLang = "UZL",
  visited = new Set()
) {
  if (!isObjectd(doc)) return;
  if (visited.has(doc)) return;
  visited.add(doc);

  for (const [key, value] of Object.entries(doc)) {
    const realValue = value?._doc ?? value;

    if (isObjectd(realValue)) {
      for (const [fieldKey, fieldVal] of Object.entries(realValue)) {
        const realValue2 = fieldVal?._doc ?? fieldVal;

        if (isMultilang(realValue2)) {
          const translated = realValue2?.[lang] ?? realValue2?.[fallbackLang];
          if (typeof translated === "string") {
            realValue[fieldKey] = translated;
          }
        }
      }

      translatePopulatedFields(realValue, lang, fallbackLang, visited);
    }
  }
}

function isMultilang(val) {
  const langs = ["UZL", "UZK", "RUS", "ENG", "QQ"];
  return isObject(val) && Object.keys(val).some((key) => langs.includes(key));
}

function isObjectd(val) {
  return val !== null && typeof val === "object" && !Array.isArray(val);
}

function isArray(value) {
  return Array.isArray(value) && typeof value === "object";
}

function isObject(value) {
  return !Array.isArray(value) && value !== null && typeof value === "object";
}

function isAllItemsString(array) {
  return array?.every((item) => typeof item === "string");
}

function isAllItemsObject(array) {
  return array?.every(
    (item) => typeof item === "object" && !Array.isArray(item)
  );
}

module.exports = {
  translateFields,
  transformData,
  translateMultilangValueArrays,
  translatePopulatedFields,
  isMultilang,
  isObjectd,
  isArray,
  isObject,
  isAllItemsString,
  isAllItemsObject,
};
