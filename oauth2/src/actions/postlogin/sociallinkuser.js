const { ManagementClient } = require("auth0");
const primaryConnectionName = "Username-Password-Authentication";

/**
 * Handler that will be called during the execution of a PostLogin flow.
 *
 * @param {Event} event - Details about the user and the context in which they are logging in.
 * @param {PostLoginAPI} api - Interface whose methods can be used to change the behavior of the login.
 */
exports.onExecutePostLogin = async (event, _api) => {
  // 本来はpost-user-registrationで行い処理であるが、該当のtriggerはSocial接続におけるユーザ作成時には発火しない。
  // そのため、ログインの際にユーザリンク処理を行う。ログインのたびに試行されるため、冪等な処理とする。

  // ソーシャル接続（oauth2）の場合のみの処理
  if (event.connection.strategy !== "oauth2") return;

  const domain = event.secrets.AUTH0_DOMAIN;
  const clientId = event.secrets.MGMT_CLIENT_ID;
  const clientSecret = event.secrets.MGMT_CLIENT_SECRET;

  const management = new ManagementClient({
    domain,
    clientId,
    clientSecret,
    scope: "read:users update:users read:connections",
  });

  const users = await management.usersByEmail
    .getByEmail({ email: event.user.email })
    .then((r) => r.data);

  // ユーザが一意に定まっている状態ならば、LINK完了済みであるため終了
  if (users.length === 1) return;

  const primaryUser = users.find((u) =>
    u.identities.some((id) => id.connection === primaryConnectionName)
  );
  if (!primaryUser) {
    throw new Error(
      `リンク先となるプライマリユーザが見つかりません user_id=${event.user.user_id}`
    );
  }

  // connection_idを得るために、connections一覧を取得
  const connections = await management.connections.getAll().then((r) => r.data);

  // 現在作成された social ユーザーのID（この時点では event.user がそれ）
  const secondaryUser = event.user;
  const secondaryIdentity = secondaryUser.identities[0];

  const linkConnectionId = connections.find(
    (c) => c.name === secondaryIdentity.name
  )?.id;
  if (!linkConnectionId) {
    throw new Error(
      `リンク元となるコネクションが見つかりません connectionName=${secondaryIdentity.name}`
    );
  }

  try {
    await management.users.link(
      { id: primaryUser.user_id },
      {
        user_id: secondaryIdentity.user_id,
        provider: secondaryIdentity.provider,
        connection_id: linkConnectionId,
      }
    );
  } catch (err) {
    throw new Error(
      `Socialユーザのリンクに失敗しました ${err}, user_id=${primaryUser.user_id}, connection=${secondaryIdentity.name}`
    );
  }
};

/**
 * Handler that will be invoked when this action is resuming after an external redirect. If your
 * onExecutePostLogin function does not perform a redirect, this function can be safely ignored.
 *
 * @param {Event} event - Details about the user and the context in which they are logging in.
 * @param {PostLoginAPI} api - Interface whose methods can be used to change the behavior of the login.
 */
// exports.onContinuePostLogin = async (event, api) => {
// };
