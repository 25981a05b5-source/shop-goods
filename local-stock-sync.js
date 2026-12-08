"use strict";

function createLocalStockSync(browser, {snapshot, canRead, apply, notify, validate=()=>{}}) {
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

  function fileVersion(file, id) {
    if (file.size>5*1024*1024) throw new Error("size");
    return {id,name:file.name,version:`calendar-v2:${file.lastModified}:${file.size}`};
  }

  function reportError(error) {
    report(error.name==="NotAllowedError"?"syncPermission":
      error.name==="NotFoundError"?"syncMissing":
      ["headers","row","size","empty"].includes(error.message)?"syncInvalid":"syncRetry");
  }

  async function check({allow=false,force=false}={}) {
    if (!connection || active || !canRead() || !force && browser.document.hidden) return;
    const current=connection;
    active=true;
    try {
      const permission=allow
        ? await current.handle.requestPermission(readMode)
        : await current.handle.queryPermission(readMode);
      if (permission!=="granted") { report("syncPermission"); return; }
      const file=await current.handle.getFile();
      const version=fileVersion(file,current.id);
      const prior=snapshot();
      if (force || prior?.id!==current.id || prior.version!==version.version) {
        const buffer=await file.arrayBuffer();
        if (current!==connection || !canRead()) return;
        if (current.remembered) {
          const saved=await connectedWorkbook("get");
          if (saved?.id!==current.id || !canRead()) return;
        }
        await apply(buffer,version,force);
      }
      report(current.remembered?(force?"syncChecked":"syncActive"):"syncSession");
    } catch (error) {
      if (current!==connection) return;
      reportError(error);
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
      const same=connection && (handle===connection.handle || await handle.isSameEntry?.(connection.handle));
      const selected={handle,id:same?connection.id:browser.crypto.randomUUID(),remembered:true};
      try {
        const file=await handle.getFile();
        const version=fileVersion(file,selected.id);
        const buffer=await file.arrayBuffer();
        if (!canRead()) return;
        validate(buffer);
        try {
          await connectedWorkbook("put",selected);
        } catch {
          if (connection?.remembered) {
            report("syncLinkError");
            return;
          }
          selected.remembered=false;
        }
        connection=selected;
        if (canRead()) await apply(buffer,version);
        report(connection.remembered?"syncActive":"syncSession");
      } catch (error) {
        reportError(error);
      }
    } catch (error) {
      if (error.name!=="AbortError") report("syncPickerError");
    } finally {
      active=false;
    }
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
    checkNow:()=>check({force:true}),allowAccess:()=>check({allow:true,force:true}),
    get status(){return latest;},
    get connected(){return Boolean(connection);}
  };
}
