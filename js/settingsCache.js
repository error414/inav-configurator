'use strict';

import FC from './fc';
import store from './store';

var settingsCache = (function() {

    let publicScope = {};
    let privateScope = {};

    const SETTINGS_KEY = 'settings';

    privateScope.getSetingKey = function(settingName) {
        return FC.CONFIG.target + '_' + FC.CONFIG.flightControllerVersion + '_' + FC.CONFIG.buildInfo + '_' + settingName;
    }

    /*
     * In-memory copy of the persisted cache. store.get() is a synchronous IPC
     * call that makes the main process re-read and re-parse the whole config
     * file and ship the complete settings object back, which costs tens of ms
     * per lookup once the cache has grown. Read it once, then serve from memory.
     */
    privateScope.settings = null;

    privateScope.load = function() {
        if (privateScope.settings === null) {
            privateScope.settings = store.get(SETTINGS_KEY, null) || {};
        }
        return privateScope.settings;
    };

    publicScope.flush = function() {
        privateScope.settings = {};
        store.delete(SETTINGS_KEY);
        console.log('Settings cache flushed');
    };

    publicScope.get = function(settingName) {
        return privateScope.load()[privateScope.getSetingKey(settingName)];
    };

    publicScope.set = function(settingName, value) {
        const settings = privateScope.load();

        settings[privateScope.getSetingKey(settingName)] = value;
        store.set(SETTINGS_KEY, settings);
    };

    return publicScope;
}());

export default settingsCache;