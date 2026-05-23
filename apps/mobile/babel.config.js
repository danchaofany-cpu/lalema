const path = require("node:path");

const appRoot = path.join(__dirname, "app");

const inlineExpoRouterEnv = ({ types: t }) => ({
  name: "inline-expo-router-env-for-workspace",
  visitor: {
    MemberExpression(memberPath, state) {
      const object = memberPath.node.object;
      if (t.isMetaProperty(object) && object.meta.name === "import" && object.property.name === "meta") {
        const key = memberPath.toComputedKey();
        if (t.isStringLiteral(key) && key.value === "env") {
          memberPath.replaceWith(
            t.objectExpression([
              t.objectProperty(t.identifier("MODE"), t.stringLiteral(process.env.NODE_ENV === "production" ? "production" : "development")),
            ]),
          );
        }
        return;
      }

      if (!t.isMemberExpression(object)) {
        return;
      }

      if (!t.isIdentifier(object.object, { name: "process" }) || !t.isIdentifier(object.property, { name: "env" })) {
        return;
      }

      const key = memberPath.toComputedKey();
      if (!t.isStringLiteral(key)) {
        return;
      }

      if (key.value === "EXPO_ROUTER_APP_ROOT") {
        const filename = state.filename || state.file.opts.filename || __filename;
        memberPath.replaceWith(t.stringLiteral(path.relative(path.dirname(filename), appRoot)));
      }

      if (key.value === "EXPO_ROUTER_IMPORT_MODE") {
        memberPath.replaceWith(t.stringLiteral("sync"));
      }
    },
  },
});

module.exports = function (api) {
  api.cache(true);

  return {
    presets: ["babel-preset-expo"],
    plugins: [inlineExpoRouterEnv],
  };
};
