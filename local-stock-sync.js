"use strict";

function createLocalStockSync(browser, {snapshot, canRead, apply, notify}) {
  const supported=typeof browser?.showOpenFilePicker==="function";
  const connectionSlot="connected-workbook";
  const readMode={mode:"read"};
  let connection, active=false, database, latest={key:"syncIdle"};

  function report(key) {
    latest={key,id:connection?.id,name:connection?.handle.name};
    notify();
  }

  function connectedWorkbook(action, value) {
    if (!database) {
      database=new Promise((resolve,reject)=>{
        const request=browser.indexedDB.open("shop-goods-file-connections",1);
        request.onupgradeneeded=()=>request.result.createObjectStore("files");
        request.onsuccess=()=>resolve(request.result);
        request.onerror=()=>reject(request.error);
      });
    }
    return database.then(db=>new Promise((resolve,reject)=>{
      const transaction=db.transaction("files",action==="get"?"readonly":"readwrite");
      const store=transaction.objectStore("files");
      const request=action==="put"?store.put(value,connectionSlot):store[action](connectionSlot);
      transaction.oncomplete=()=>resolve(request.result);
      transaction.onabort=()=>reject(transaction.error);
    }));
  }

  async function check({interactive=false,force=false}={}) {
    if (!connection || active || !canRead() || !interactive && browser.document.hidden) return;
    const current=connection;
    active=true;
    try {
      const permission=interactive
        ? await current.handle.requestPermission(readMode)
        : await current.handle.queryPermission(readMode);
      if (permission!=="granted") { report("syncPermission"); return; }
      const file=await current.handle.getFile();
      if (file.size>5*1024*1024) throw new Error("size");
      const prior=snapshot();
      const version=`${file.lastModified}:${file.size}`;
      if (force || prior?.id!==current.id || prior.version!==version) {
        const buffer=await file.arrayBuffer();
        if (current!==connection || !canRead()) return;
        if (current.remembered) {
          const saved=await connectedWorkbook("get");
          if (saved?.id!==current.id || !canRead()) return;
        }
        await apply(buffer,{id:current.id,name:file.name,version},force);
      }
      report(current.remembered?(interactive?"syncChecked":"syncActive"):"syncSession");
    } catch (error) {
      if (current!==connection) return;
      report(error.name==="NotAllowedError"?"syncPermission":
        error.name==="NotFoundError"?"syncMissing":
        ["headers","row","size","empty"].includes(error.message)?"syncInvalid":"syncRetry");
    } finally {
      active=false;
    }
  }

  async function choose() {
    if (!supported || active || !canRead()) return;
    active=true;
    try {
      const [handle]=await browser.showOpenFilePicker({
        types:[{description:"Excel workbook",accept:{"application/vnd.openxmlformats-officedocument.spreadsheetml.sheet":[".xlsx"]}}],
        excludeAcceptAllOption:true
      });
      if (!handle) return;
      connection={handle,id:browser.crypto.randomUUID(),remembered:true};
      try {
        await connectedWorkbook("put",connection);
      } catch {
        connection.remembered=false;
      }
    } catch (error) {
      if (error.name!=="AbortError") report("syncPickerError");
      return;
    } finally {
      active=false;
    }
    await check();
  }

  async function disconnect() {
    if (!connection || active) return;
    active=true;
    try {
      if (connection.remembered) await connectedWorkbook("delete");
      connection=null;
      report("syncIdle");
    } catch {
      report("syncRetry");
    } finally {
      active=false;
    }
  }

  async function start() {
    if (!supported) return;
    try {
      connection=await connectedWorkbook("get");
    } catch {
      // A file can still be connected for the current visit.
    }
    await check();
    browser.setInterval(()=>void check(),10000);
    browser.addEventListener("focus",()=>void check());
    browser.document.addEventListener("visibilitychange",()=>void check());
  }

  return {supported,start,choose,disconnect,
    checkNow:()=>check({interactive:true,force:true}),
    get status(){return latest;},
    get connected(){return Boolean(connection);}
  };
}
