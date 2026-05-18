const default_options = {
  background: false,
};

chrome.commands.onCommand.addListener(async command => {
  if (command == 'duplicate-tab') {
    const options = await chrome.storage.sync.get(default_options);
    const tabs = await chrome.tabs.query({
      currentWindow: true,
      highlighted: true,
    });
    if (tabs.length === 1) {
      // Handle the simple case with a single tab separately
      const tab = tabs[0];
      let rootTab= tab.url
      console.log(`Tab's url:${rootTab}`);

      rootTab= rootTab.split("/")
      rootTab=rootTab.slice(0,3);
      rootTab[1]= "//";

      let rootTabUrl=""
      for (c of rootTab){
        // console.log(`${c}`);
        rootTabUrl = rootTabUrl.concat(c);
      }
      console.log(`Tab's root url:${rootTabUrl}`);

      await chrome.tabs.create({
        url: rootTabUrl,
        active: !options.background,
      });
      // if (options.background) {
      //   // Focus the old tab
      //   await chrome.tabs.update(tab.id, { active: true });
      // }
    } else {
      const pinnedTabs = tabs.filter(t => t.pinned);
      const lastPinnedTab = pinnedTabs[pinnedTabs.length - 1];
      const lastTab = tabs[tabs.length - 1];
      const newTabs = [];
      let pinnedIndex = 0;
      let index = 0;
      let tabToActivate;
      let tabToDeactivate;
      for (const tab of tabs) {
        const rootTab= tab.url
        console.log(`Tab's url:${rootTab}`);
        const newTab = await chrome.tabs.duplicate(tab.id);
        newTabs.push(newTab);
        let newIndex;
        if (tab.pinned) {
          newIndex = lastPinnedTab.index + pinnedIndex + 1;
          pinnedIndex++;
        } else {
          newIndex = pinnedTabs.length + lastTab.index + index + 1;
          index++;
        }
        await chrome.tabs.move(newTab.id, { index: newIndex });
        if (tab.active) {
          tabToActivate = options.background ? tab : newTab;
        }
        if (options.background) {
          tabToDeactivate = newTab;
        }
      }
      for (const tab of options.background ? tabs : newTabs) {
        await chrome.tabs.update(tab.id, { highlighted: true });
      }
      if (tabToDeactivate) {
        await chrome.tabs.update(tabToDeactivate.id, { highlighted: false });
      }
      await chrome.tabs.update(tabToActivate.id, { highlighted: false });
      await chrome.tabs.update(tabToActivate.id, { highlighted: true });
    }
  }
});
