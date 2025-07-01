const { ManagementClient } = require("auth0");

exports.onExecutePostLogin = async (event, api) => {
  const management = new ManagementClient({
    domain: event.secrets.AUTH0_DOMAIN,
    clientId: event.secrets.MGMT_API_CLIENT_ID,
    clientSecret: event.secrets.MGMT_API_CLIENT_SECRET,
    scope: "read:device_credentials",
  });

  const devices = await management.getDeviceCredentials({
    user_id: event.user.user_id,
    type: "guardian", // Guardianのデバイスに限定
  });

  // デバイスが登録されている場合は、guardianによるMFAを有効化する
  if (Array.isArray(devices) && devices.length > 0) {
    api.multifactor.enable("guardian", {
      allowRememberBrowser: true,
    });
  }
};
