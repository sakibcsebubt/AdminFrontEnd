import {enableProdMode} from '@angular/core';
import {platformBrowserDynamic} from '@angular/platform-browser-dynamic';

import {AppModule} from './app/app.module';
import {environment} from './environments/environment';
import {ClientSettings} from './settings/clientSettings';

const client: ClientSettings = new ClientSettings();
const clientConfig = client.getClientInfo();

const script = document.createElement('script');
script.src = 'https://code.responsivevoice.org/responsivevoice.js?key=' + clientConfig.responsiveVoiceApiKey;
document.head.appendChild(script);

if (environment.production) {
  enableProdMode();
  console.log = () => {
  };
}

platformBrowserDynamic().bootstrapModule(AppModule)
  .catch(err => console.error(err));
