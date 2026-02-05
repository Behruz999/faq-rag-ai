function populatePaths(schema, selectFields = ["title"]) {
  const populatePaths = [];

  schema.eachPath((pathName, schemaType) => {
    // console.log("2222", pathName, schemaType);

    // Oddiy ref
    if (schemaType.options && typeof schemaType.options.ref === "string") {
      populatePaths.push({
        path: pathName,
        select: selectFields,
        strictPopulate: false,
      });
    }

    // Array ichidagi ref
    if (
      schemaType.instance === "Array" &&
      schemaType.caster &&
      schemaType.caster.options &&
      typeof schemaType.caster.options.ref === "string"
    ) {
      populatePaths.push({
        path: pathName,
        select: selectFields,
        strictPopulate: false,
      });
    }
  });

  // console.log("2222", populatePaths);

  return populatePaths;
}

module.exports = populatePaths;
