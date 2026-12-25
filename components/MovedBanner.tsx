import React from 'react';
import CryptoJS from 'crypto-js';
import type { Device } from '../types';

const NEW_APP = 'https://rebooter.ikontrow.co.ke/';
const APP_SECRET_KEY = "RemoteRebooterSecureKey2024";

// One random number per phone, so the server can tell phones apart
const phoneId = (): string => {
  let id = window.localStorage.getItem('moveId') || '';
  if (!/^[a-f0-9]{32}$/.test(id)) {
    const bytes = window.crypto.getRandomValues(new Uint8Array(16));
    id = Array.from(bytes).map(b => b.toString(16).padStart(2, '0')).join('');
    window.localStorage.setItem('moveId', id);
  }
  return id;
};

// The app has a new address. The devices saved on this phone go along in the link (encrypted, never sent to
// a server by the browser: everything after # stays on the phone), so nobody has to scan the QR code again.
const MovedBanner: React.FC<{ devices: Device[] }> = ({ devices }) => {
  const openNewApp = () => {
    const list = devices.map(d => ({
      device_id: d.device_id, broker: d.broker, port: d.port, user: d.user, pass: d.pass,
      custom_name: d.custom_name, schedules: d.schedules,
      autoPingReboot: d.autoPingReboot, pingThreshold: d.pingThreshold,
    }));
    const text = CryptoJS.AES.encrypt(JSON.stringify({ v: 'move', phone: phoneId(), devices: list }), APP_SECRET_KEY).toString();
    window.location.href = NEW_APP + '#move=' + encodeURIComponent(text);
  };

  return (
    <div className="m-4 mb-0 p-4 rounded-lg bg-blue-600 text-white shadow-lg">
      <h2 className="text-lg font-bold">A new Remote Rebooter app is here</h2>
      <p className="text-sm mt-1">
        We have upgraded to a better app. Please migrate before <b>31 December 2026</b> to keep controlling your rebooter.
      </p>
      <p className="text-sm mt-1">
        {devices.length > 0
          ? 'One tap: the new app opens with your devices already in it. No QR scanning needed.'
          : 'Tap the button to open the new app.'}
      </p>
      <p className="text-sm mt-1">Your rebooter also gets a free update. Please keep it switched on and connected to the internet.</p>
      <button onClick={openNewApp} className="mt-3 w-full bg-white text-blue-700 font-bold py-2 rounded-md">Migrate to the new app</button>
    </div>
  );
};

export default MovedBanner;
