import Keycloak from "keycloak-js";

const keycloak = new Keycloak({

  url: 'http://localhost:8080',
  realm: 'symptomcheck-realm',
  clientId: 'angular-client'

});

export function initializeKeycloak() {
  return async () => {
    await keycloak.init({
      onLoad: "login-required",
      checkLoginIframe: false,
    });
  };
}

export default keycloak;
