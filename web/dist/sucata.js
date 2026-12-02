var Sucata=(()=>{var Tr=Object.create;var un=Object.defineProperty;var Lr=Object.getOwnPropertyDescriptor;var Sr=Object.getOwnPropertyNames;var Mr=Object.getPrototypeOf,Fr=Object.prototype.hasOwnProperty;var qe=(m=>typeof require<"u"?require:typeof Proxy<"u"?new Proxy(m,{get:(s,o)=>(typeof require<"u"?require:s)[o]}):m)(function(m){if(typeof require<"u")return require.apply(this,arguments);throw Error('Dynamic require of "'+m+'" is not supported')});var Or=(m,s)=>()=>{try{return s||m((s={exports:{}}).exports,s),s.exports}catch(o){throw s=0,o}},Ar=(m,s)=>{for(var o in s)un(m,o,{get:s[o],enumerable:!0})},Ct=(m,s,o,c)=>{if(s&&typeof s=="object"||typeof s=="function")for(let v of Sr(s))!Fr.call(m,v)&&v!==o&&un(m,v,{get:()=>s[v],enumerable:!(c=Lr(s,v))||c.enumerable});return m};var Pt=(m,s,o)=>(o=m!=null?Tr(Mr(m)):{},Ct(s||!m||!m.__esModule?un(o,"default",{value:m,enumerable:!0}):o,m)),Ir=m=>Ct(un({},"__esModule",{value:!0}),m);var Dt=Or((cn,Nt)=>{(function(m,s){typeof cn=="object"&&typeof Nt<"u"?s(cn):typeof define=="function"&&define.amd?define(["exports"],s):(m=typeof globalThis<"u"?globalThis:m||self,s(m.wasmoon={}))})(cn,(function(m){"use strict";var s=typeof document<"u"?document.currentScript:null;m.LuaReturn=void 0,(function(k){k[k.Ok=0]="Ok",k[k.Yield=1]="Yield",k[k.ErrorRun=2]="ErrorRun",k[k.ErrorSyntax=3]="ErrorSyntax",k[k.ErrorMem=4]="ErrorMem",k[k.ErrorErr=5]="ErrorErr",k[k.ErrorFile=6]="ErrorFile"})(m.LuaReturn||(m.LuaReturn={}));let o=4,c=-1,v=1e6,y=-v-1e3;m.LuaType=void 0,(function(k){k[k.None=-1]="None",k[k.Nil=0]="Nil",k[k.Boolean=1]="Boolean",k[k.LightUserdata=2]="LightUserdata",k[k.Number=3]="Number",k[k.String=4]="String",k[k.Table=5]="Table",k[k.Function=6]="Function",k[k.Userdata=7]="Userdata",k[k.Thread=8]="Thread"})(m.LuaType||(m.LuaType={})),m.LuaEventCodes=void 0,(function(k){k[k.Call=0]="Call",k[k.Ret=1]="Ret",k[k.Line=2]="Line",k[k.Count=3]="Count",k[k.TailCall=4]="TailCall"})(m.LuaEventCodes||(m.LuaEventCodes={})),m.LuaEventMasks=void 0,(function(k){k[k.Call=1]="Call",k[k.Ret=2]="Ret",k[k.Line=4]="Line",k[k.Count=8]="Count"})(m.LuaEventMasks||(m.LuaEventMasks={})),m.LuaLibraries=void 0,(function(k){k.Base="_G",k.Coroutine="coroutine",k.Table="table",k.IO="io",k.OS="os",k.String="string",k.UTF8="utf8",k.Math="math",k.Debug="debug",k.Package="package"})(m.LuaLibraries||(m.LuaLibraries={}));class F extends Error{}class _{constructor(t,a){this.target=t,this.options=a}}function x(k,t){return new _(k,t)}class L extends Number{}class E extends Array{}let Z=1e3;class G{constructor(t,a,h,d){this.closed=!1,this.lua=t,this.typeExtensions=a,this.address=h,this.parent=d}newThread(){let t=this.lua.lua_newthread(this.address);if(!t)throw new Error("lua_newthread returned a null pointer");return new G(this.lua,this.typeExtensions,t,this.parent||this)}resetThread(){this.assertOk(this.lua.lua_resetthread(this.address))}loadString(t,a){let h=this.lua.module.lengthBytesUTF8(t),d=h+1,w=this.lua.module._malloc(d);try{this.lua.module.stringToUTF8(t,w,d),this.assertOk(this.lua.luaL_loadbufferx(this.address,w,h,a??w,null))}finally{this.lua.module._free(w)}}loadFile(t){this.assertOk(this.lua.luaL_loadfilex(this.address,t,null))}resume(t=0){let a=this.lua.module._malloc(o);try{return this.lua.module.setValue(a,0,"i32"),{result:this.lua.lua_resume(this.address,null,t,a),resultCount:this.lua.module.getValue(a,"i32")}}finally{this.lua.module._free(a)}}getTop(){return this.lua.lua_gettop(this.address)}setTop(t){this.lua.lua_settop(this.address,t)}remove(t){return this.lua.lua_remove(this.address,t)}setField(t,a,h){t=this.lua.lua_absindex(this.address,t),this.pushValue(h),this.lua.lua_setfield(this.address,t,a)}async run(t=0,a){let h=this.timeout;try{a?.timeout!==void 0&&this.setTimeout(Date.now()+a.timeout);let d=this.resume(t);for(;d.result===m.LuaReturn.Yield;){if(this.timeout&&Date.now()>this.timeout)throw d.resultCount>0&&this.pop(d.resultCount),new F("thread timeout exceeded");if(d.resultCount>0){let w=this.getValue(-1);this.pop(d.resultCount),w===Promise.resolve(w)?await w:await new Promise(O=>setImmediate(O))}else await new Promise(w=>setImmediate(w));d=this.resume(0)}return this.assertOk(d.result),this.getStackValues()}finally{a?.timeout!==void 0&&this.setTimeout(h)}}runSync(t=0){let a=this.getTop()-t-1;return this.assertOk(this.lua.lua_pcallk(this.address,t,c,0,0,null)),this.getStackValues(a)}pop(t=1){this.lua.lua_pop(this.address,t)}call(t,...a){let h=this.lua.lua_getglobal(this.address,t);if(h!==m.LuaType.Function)throw new Error(`A function of type '${h}' was pushed, expected is ${m.LuaType.Function}`);for(let w of a)this.pushValue(w);let d=this.getTop()-a.length-1;return this.lua.lua_callk(this.address,a.length,c,0,null),this.getStackValues(d)}getStackValues(t=0){let a=this.getTop()-t,h=new E(a);for(let d=0;d<a;d++)h[d]=this.getValue(t+d+1);return h}stateToThread(t){var a;return t===((a=this.parent)===null||a===void 0?void 0:a.address)?this.parent:new G(this.lua,this.typeExtensions,t,this.parent||this)}pushValue(t,a){let h=this.getValueDecorations(t),d=h.target;if(d instanceof G){this.lua.lua_pushthread(d.address)===1||this.lua.lua_xmove(d.address,this.address,1);return}let w=this.getTop();switch(typeof d){case"undefined":this.lua.lua_pushnil(this.address);break;case"number":Number.isInteger(d)?this.lua.lua_pushinteger(this.address,BigInt(d)):this.lua.lua_pushnumber(this.address,d);break;case"string":this.lua.lua_pushstring(this.address,d);break;case"boolean":this.lua.lua_pushboolean(this.address,d?1:0);break;default:if(!this.typeExtensions.find(O=>O.extension.pushValue(this,h,a)))throw new Error(`The type '${typeof d}' is not supported by Lua`)}if(h.options.metatable&&this.setMetatable(-1,h.options.metatable),this.getTop()!==w+1)throw new Error(`pushValue expected stack size ${w+1}, got ${this.getTop()}`)}setMetatable(t,a){if(t=this.lua.lua_absindex(this.address,t),this.lua.lua_getmetatable(this.address,t)){this.pop(1);let h=this.getMetatableName(t);throw new Error(`data already has associated metatable: ${h||"unknown name"}`)}this.pushValue(a),this.lua.lua_setmetatable(this.address,t)}getMetatableName(t){let a=this.lua.luaL_getmetafield(this.address,t,"__name");if(a===m.LuaType.Nil)return;if(a!==m.LuaType.String){this.pop(1);return}let h=this.lua.lua_tolstring(this.address,-1,null);return this.pop(1),h}getValue(t,a,h){t=this.lua.lua_absindex(this.address,t);let d=a??this.lua.lua_type(this.address,t);switch(d){case m.LuaType.None:return;case m.LuaType.Nil:return null;case m.LuaType.Number:return this.lua.lua_tonumberx(this.address,t,null);case m.LuaType.String:return this.lua.lua_tolstring(this.address,t,null);case m.LuaType.Boolean:return!!this.lua.lua_toboolean(this.address,t);case m.LuaType.Thread:return this.stateToThread(this.lua.lua_tothread(this.address,t));default:{let w;(d===m.LuaType.Table||d===m.LuaType.Userdata)&&(w=this.getMetatableName(t));let O=this.typeExtensions.find(D=>D.extension.isType(this,t,d,w));return O?O.extension.getValue(this,t,h):(console.warn(`The type '${this.lua.lua_typename(this.address,d)}' returned is not supported on JS`),new L(this.lua.lua_topointer(this.address,t)))}}}close(){this.isClosed()||(this.hookFunctionPointer&&this.lua.module.removeFunction(this.hookFunctionPointer),this.closed=!0)}setTimeout(t){t&&t>0?(this.hookFunctionPointer||(this.hookFunctionPointer=this.lua.module.addFunction(()=>{Date.now()>t&&(this.pushValue(new F("thread timeout exceeded")),this.lua.lua_error(this.address))},"vii")),this.lua.lua_sethook(this.address,this.hookFunctionPointer,m.LuaEventMasks.Count,Z),this.timeout=t):this.hookFunctionPointer&&(this.hookFunctionPointer=void 0,this.timeout=void 0,this.lua.lua_sethook(this.address,null,0,0))}getTimeout(){return this.timeout}getPointer(t){return new L(this.lua.lua_topointer(this.address,t))}isClosed(){var t;return!this.address||this.closed||!!(!((t=this.parent)===null||t===void 0)&&t.isClosed())}indexToString(t){let a=this.lua.luaL_tolstring(this.address,t,null);return this.pop(),a}dumpStack(t=console.log){let a=this.getTop();for(let h=1;h<=a;h++){let d=this.lua.lua_type(this.address,h),w=this.lua.lua_typename(this.address,d),O=this.getPointer(h),D=this.indexToString(h),R=this.getValue(h,d);t(h,w,O,D,R)}}assertOk(t){if(t!==m.LuaReturn.Ok&&t!==m.LuaReturn.Yield){let a=m.LuaReturn[t],h=new Error(`Lua Error(${a}/${t})`);if(this.getTop()>0)if(t===m.LuaReturn.ErrorMem)h.message=this.lua.lua_tolstring(this.address,-1,null);else{let d=this.getValue(-1);d instanceof Error&&(h.stack=d.stack),h.message=this.indexToString(-1)}if(t!==m.LuaReturn.ErrorMem)try{this.lua.luaL_traceback(this.address,this.address,null,1);let d=this.lua.lua_tolstring(this.address,-1,null);d.trim()!=="stack traceback:"&&(h.message=`${h.message}
${d}`),this.pop(1)}catch(d){console.warn("Failed to generate stack trace",d)}throw h}}getValueDecorations(t){return t instanceof _?t:new _(t,{})}}class re extends G{constructor(t,a){if(a){let h={memoryUsed:0},d=t.module.addFunction((O,D,R,$)=>{if($===0)return D&&(h.memoryUsed-=R,t.module._free(D)),0;let V=D?$-R:$,H=h.memoryUsed+V;if($>R&&h.memoryMax&&H>h.memoryMax)return 0;let q=t.module._realloc(D,$);return q&&(h.memoryUsed=H),q},"iiiii"),w=t.lua_newstate(d,null);if(!w)throw t.module.removeFunction(d),new Error("lua_newstate returned a null pointer");super(t,[],w),this.memoryStats=h,this.allocatorFunctionPointer=d}else super(t,[],t.luaL_newstate());if(this.isClosed())throw new Error("Global state could not be created (probably due to lack of memory)")}close(){if(!this.isClosed()){super.close(),this.lua.lua_close(this.address),this.allocatorFunctionPointer&&this.lua.module.removeFunction(this.allocatorFunctionPointer);for(let t of this.typeExtensions)t.extension.close()}}registerTypeExtension(t,a){this.typeExtensions.push({extension:a,priority:t}),this.typeExtensions.sort((h,d)=>d.priority-h.priority)}loadLibrary(t){switch(t){case m.LuaLibraries.Base:this.lua.luaopen_base(this.address);break;case m.LuaLibraries.Coroutine:this.lua.luaopen_coroutine(this.address);break;case m.LuaLibraries.Table:this.lua.luaopen_table(this.address);break;case m.LuaLibraries.IO:this.lua.luaopen_io(this.address);break;case m.LuaLibraries.OS:this.lua.luaopen_os(this.address);break;case m.LuaLibraries.String:this.lua.luaopen_string(this.address);break;case m.LuaLibraries.UTF8:this.lua.luaopen_string(this.address);break;case m.LuaLibraries.Math:this.lua.luaopen_math(this.address);break;case m.LuaLibraries.Debug:this.lua.luaopen_debug(this.address);break;case m.LuaLibraries.Package:this.lua.luaopen_package(this.address);break}this.lua.lua_setglobal(this.address,t)}get(t){let a=this.lua.lua_getglobal(this.address,t),h=this.getValue(-1,a);return this.pop(),h}set(t,a){this.pushValue(a),this.lua.lua_setglobal(this.address,t)}getTable(t,a){let h=this.getTop(),d=this.lua.lua_getglobal(this.address,t);try{if(d!==m.LuaType.Table)throw new TypeError(`Unexpected type in ${t}. Expected ${m.LuaType[m.LuaType.Table]}. Got ${m.LuaType[d]}.`);a(h+1)}finally{this.getTop()!==h+1&&console.warn(`getTable: expected stack size ${h} got ${this.getTop()}`),this.setTop(h)}}getMemoryUsed(){return this.getMemoryStatsRef().memoryUsed}getMemoryMax(){return this.getMemoryStatsRef().memoryMax}setMemoryMax(t){this.getMemoryStatsRef().memoryMax=t}getMemoryStatsRef(){if(!this.memoryStats)throw new Error("Memory allocations is not being traced, please build engine with { traceAllocations: true }");return this.memoryStats}}class Q{constructor(t,a){this.thread=t,this.name=a}isType(t,a,h,d){return h===m.LuaType.Userdata&&d===this.name}getValue(t,a,h){let d=t.lua.luaL_testudata(t.address,a,this.name);if(!d)throw new Error(`data does not have the expected metatable: ${this.name}`);let w=t.lua.module.getValue(d,"*");return t.lua.getRef(w)}pushValue(t,a,h){let{target:d}=a,w=t.lua.ref(d),O=t.lua.lua_newuserdatauv(t.address,o,0);if(t.lua.module.setValue(O,w,"*"),m.LuaType.Nil===t.lua.luaL_getmetatable(t.address,this.name))throw t.pop(2),new Error(`metatable not found: ${this.name}`);return t.lua.lua_setmetatable(t.address,-2),!0}}class ue extends Q{constructor(t,a){if(super(t,"js_error"),this.gcPointer=t.lua.module.addFunction(h=>{let d=t.lua.luaL_checkudata(h,1,this.name),w=t.lua.module.getValue(d,"*");return t.lua.unref(w),m.LuaReturn.Ok},"ii"),t.lua.luaL_newmetatable(t.address,this.name)){let h=t.lua.lua_gettop(t.address);t.lua.lua_pushstring(t.address,"protected metatable"),t.lua.lua_setfield(t.address,h,"__metatable"),t.lua.lua_pushcclosure(t.address,this.gcPointer,0),t.lua.lua_setfield(t.address,h,"__gc"),t.pushValue((d,w)=>w==="message"?d.message:null),t.lua.lua_setfield(t.address,h,"__index"),t.pushValue(d=>d.message),t.lua.lua_setfield(t.address,h,"__tostring")}t.lua.lua_pop(t.address,1),a&&t.set("Error",{create:h=>{if(h&&typeof h!="string")throw new Error("message must be a string");return new Error(h)}})}pushValue(t,a){return a.target instanceof Error?super.pushValue(t,a):!1}close(){this.thread.lua.module.removeFunction(this.gcPointer)}}function fe(k,t){return new ue(k,t)}class ce{constructor(t){this.count=t}}function de(k,t){return new _(k,t)}class Ht extends Q{constructor(t,a){super(t,"js_function"),this.functionRegistry=typeof FinalizationRegistry<"u"?new FinalizationRegistry(h=>{this.thread.isClosed()||this.thread.lua.luaL_unref(this.thread.address,y,h)}):void 0,this.options=a,this.callbackContext=t.newThread(),this.callbackContextIndex=this.thread.lua.luaL_ref(t.address,y),this.functionRegistry||console.warn("FunctionTypeExtension: FinalizationRegistry not found. Memory leaks likely."),this.gcPointer=t.lua.module.addFunction(h=>{t.lua.luaL_checkudata(h,1,this.name);let d=t.lua.luaL_checkudata(h,1,this.name),w=t.lua.module.getValue(d,"*");return t.lua.unref(w),m.LuaReturn.Ok},"ii"),t.lua.luaL_newmetatable(t.address,this.name)&&(t.lua.lua_pushstring(t.address,"__gc"),t.lua.lua_pushcclosure(t.address,this.gcPointer,0),t.lua.lua_settable(t.address,-3),t.lua.lua_pushstring(t.address,"__metatable"),t.lua.lua_pushstring(t.address,"protected metatable"),t.lua.lua_settable(t.address,-3)),t.lua.lua_pop(t.address,1),this.functionWrapper=t.lua.module.addFunction(h=>{let d=t.stateToThread(h),w=t.lua.luaL_checkudata(h,t.lua.lua_upvalueindex(1),this.name),O=t.lua.module.getValue(w,"*"),{target:D,options:R}=t.lua.getRef(O),$=d.getTop(),V=[];if(R.receiveThread&&V.push(d),R.receiveArgsQuantity)V.push($);else for(let H=1;H<=$;H++){let q=d.getValue(H);(H!==1||!R?.self||q!==R.self)&&V.push(q)}try{let H=D.apply(R?.self,V);if(H===void 0)return 0;if(H instanceof ce)return H.count;if(H instanceof E){for(let q of H)d.pushValue(q);return H.length}else return d.pushValue(H),1}catch(H){if(H===1/0)throw H;return d.pushValue(H),d.lua.lua_error(d.address)}},"ii")}close(){this.thread.lua.module.removeFunction(this.gcPointer),this.thread.lua.module.removeFunction(this.functionWrapper),this.callbackContext.close(),this.callbackContext.lua.luaL_unref(this.callbackContext.address,y,this.callbackContextIndex)}isType(t,a,h){return h===m.LuaType.Function}pushValue(t,a){if(typeof a.target!="function")return!1;let h=t.lua.ref(a),d=t.lua.lua_newuserdatauv(t.address,o,0);if(t.lua.module.setValue(d,h,"*"),m.LuaType.Nil===t.lua.luaL_getmetatable(t.address,this.name))throw t.pop(1),t.lua.unref(h),new Error(`metatable not found: ${this.name}`);return t.lua.lua_setmetatable(t.address,-2),t.lua.lua_pushcclosure(t.address,this.functionWrapper,1),!0}getValue(t,a){var h;t.lua.lua_pushvalue(t.address,a);let d=t.lua.luaL_ref(t.address,y),w=(...O)=>{var D;if(this.callbackContext.isClosed()){console.warn("Tried to call a function after closing lua state");return}let R=this.callbackContext.newThread();try{let $=R.lua.lua_rawgeti(R.address,y,BigInt(d));if($!==m.LuaType.Function){let H=R.lua.luaL_getmetafield(R.address,-1,"__call");if(R.pop(),H!==m.LuaType.Function)throw new Error(`A value of type '${$}' was pushed but it is not callable`)}for(let H of O)R.pushValue(H);!((D=this.options)===null||D===void 0)&&D.functionTimeout&&R.setTimeout(Date.now()+this.options.functionTimeout);let V=R.lua.lua_pcallk(R.address,O.length,1,0,0,null);if(V===m.LuaReturn.Yield)throw new Error("cannot yield in callbacks from javascript");return R.assertOk(V),R.getTop()>0?R.getValue(-1):void 0}finally{R.close(),this.callbackContext.pop()}};return(h=this.functionRegistry)===null||h===void 0||h.register(w,d),w}}function Wt(k,t){return new Ht(k,t)}class Gt extends Q{constructor(t){if(super(t,"js_null"),this.gcPointer=t.lua.module.addFunction(a=>{let h=t.lua.luaL_checkudata(a,1,this.name),d=t.lua.module.getValue(h,"*");return t.lua.unref(d),m.LuaReturn.Ok},"ii"),t.lua.luaL_newmetatable(t.address,this.name)){let a=t.lua.lua_gettop(t.address);t.lua.lua_pushstring(t.address,"protected metatable"),t.lua.lua_setfield(t.address,a,"__metatable"),t.lua.lua_pushcclosure(t.address,this.gcPointer,0),t.lua.lua_setfield(t.address,a,"__gc"),t.pushValue(()=>null),t.lua.lua_setfield(t.address,a,"__index"),t.pushValue(()=>"null"),t.lua.lua_setfield(t.address,a,"__tostring"),t.pushValue((h,d)=>h===d),t.lua.lua_setfield(t.address,a,"__eq")}t.lua.lua_pop(t.address,1),super.pushValue(t,new _({},{})),t.lua.lua_setglobal(t.address,"null")}getValue(t,a){if(!t.lua.luaL_testudata(t.address,a,this.name))throw new Error(`data does not have the expected metatable: ${this.name}`);return null}pushValue(t,a){return a?.target!==null?!1:(t.lua.lua_getglobal(t.address,"null"),!0)}close(){this.thread.lua.module.removeFunction(this.gcPointer)}}function Yt(k){return new Gt(k)}class qt extends Q{constructor(t,a){if(super(t,"js_promise"),this.gcPointer=t.lua.module.addFunction(h=>{let d=t.lua.luaL_checkudata(h,1,this.name),w=t.lua.module.getValue(d,"*");return t.lua.unref(w),m.LuaReturn.Ok},"ii"),t.lua.luaL_newmetatable(t.address,this.name)){let h=t.lua.lua_gettop(t.address);t.lua.lua_pushstring(t.address,"protected metatable"),t.lua.lua_setfield(t.address,h,"__metatable"),t.lua.lua_pushcclosure(t.address,this.gcPointer,0),t.lua.lua_setfield(t.address,h,"__gc");let d=w=>{if(Promise.resolve(w)!==w&&typeof w.then!="function")throw new Error("promise method called without self instance");return!0};t.pushValue({next:(w,...O)=>d(w)&&w.then(...O),catch:(w,...O)=>d(w)&&w.catch(...O),finally:(w,...O)=>d(w)&&w.finally(...O),await:de((w,O)=>{if(d(O),w.address===t.address)throw new Error("cannot await in the main thread");let D,R=O.then(V=>{D={status:"fulfilled",value:V}}).catch(V=>{D={status:"rejected",value:V}}),$=this.thread.lua.module.addFunction(V=>{if(!D)return t.lua.lua_yieldk(w.address,0,0,$);this.thread.lua.module.removeFunction($);let H=t.stateToThread(V);if(D.status==="rejected")return H.pushValue(D.value||new Error("promise rejected with no error")),this.thread.lua.lua_error(V);if(D.value instanceof ce)return D.value.count;if(D.value instanceof E){for(let q of D.value)H.pushValue(q);return D.value.length}else return H.pushValue(D.value),1},"iiii");return w.pushValue(R),new ce(t.lua.lua_yieldk(w.address,1,0,$))},{receiveThread:!0})}),t.lua.lua_setfield(t.address,h,"__index"),t.pushValue((w,O)=>w===O),t.lua.lua_setfield(t.address,h,"__eq")}t.lua.lua_pop(t.address,1),a&&t.set("Promise",{create:h=>new Promise(h),all:h=>{if(!Array.isArray(h))throw new Error("argument must be an array of promises");return Promise.all(h.map(d=>Promise.resolve(d)))},resolve:h=>Promise.resolve(h)})}close(){this.thread.lua.module.removeFunction(this.gcPointer)}pushValue(t,a){return Promise.resolve(a.target)!==a.target&&typeof a.target.then!="function"?!1:super.pushValue(t,a)}}function Xt(k,t){return new qt(k,t)}function Wn(k,t){return new _(k,t||{})}class Kt extends Q{constructor(t){if(super(t,"js_proxy"),this.gcPointer=t.lua.module.addFunction(a=>{let h=t.lua.luaL_checkudata(a,1,this.name),d=t.lua.module.getValue(h,"*");return t.lua.unref(d),m.LuaReturn.Ok},"ii"),t.lua.luaL_newmetatable(t.address,this.name)){let a=t.lua.lua_gettop(t.address);t.lua.lua_pushstring(t.address,"protected metatable"),t.lua.lua_setfield(t.address,a,"__metatable"),t.lua.lua_pushcclosure(t.address,this.gcPointer,0),t.lua.lua_setfield(t.address,a,"__gc"),t.pushValue((h,d)=>{switch(typeof d){case"number":d=d-1;case"string":break;default:throw new Error("Only strings or numbers can index js objects")}let w=h[d];return typeof w=="function"?de(w,{self:h}):w}),t.lua.lua_setfield(t.address,a,"__index"),t.pushValue((h,d,w)=>{switch(typeof d){case"number":d=d-1;case"string":break;default:throw new Error("Only strings or numbers can index js objects")}h[d]=w}),t.lua.lua_setfield(t.address,a,"__newindex"),t.pushValue(h=>{var d,w;return(w=(d=h.toString)===null||d===void 0?void 0:d.call(h))!==null&&w!==void 0?w:typeof h}),t.lua.lua_setfield(t.address,a,"__tostring"),t.pushValue(h=>h.length||0),t.lua.lua_setfield(t.address,a,"__len"),t.pushValue(h=>{let d=Object.getOwnPropertyNames(h),w=0;return E.of(()=>{let O=E.of(d[w],h[d[w]]);return w++,O},h,null)}),t.lua.lua_setfield(t.address,a,"__pairs"),t.pushValue((h,d)=>h===d),t.lua.lua_setfield(t.address,a,"__eq"),t.pushValue((h,...d)=>(d[0]===h&&d.shift(),h(...d))),t.lua.lua_setfield(t.address,a,"__call")}t.lua.lua_pop(t.address,1)}isType(t,a,h,d){return h===m.LuaType.Userdata&&d===this.name}getValue(t,a){let h=t.lua.lua_touserdata(t.address,a),d=t.lua.module.getValue(h,"*");return t.lua.getRef(d)}pushValue(t,a){var h;let{target:d,options:w}=a;if(w.proxy===void 0){if(d==null||typeof d!="object"&&!(typeof d=="function"&&((h=d.prototype)===null||h===void 0?void 0:h.constructor)===d&&d.toString().startsWith("class "))||Promise.resolve(d)===d||typeof d.then=="function")return!1}else if(w.proxy===!1)return!1;return w.metatable&&!(w.metatable instanceof _)?(a.options.metatable=Wn(w.metatable,{proxy:!1}),!1):super.pushValue(t,a)}close(){this.thread.lua.module.removeFunction(this.gcPointer)}}function Jt(k){return new Kt(k)}class Zt extends Q{constructor(t){super(t,"js_table")}close(){}isType(t,a,h){return h===m.LuaType.Table}getValue(t,a,h){let d=h||new Map,w=t.lua.lua_topointer(t.address,a),O=d.get(w);if(!O){let D=this.readTableKeys(t,a);O=D.length>0&&D.every(($,V)=>$===String(V+1))?[]:{},d.set(w,O),this.readTableValues(t,a,d,O)}return O}pushValue(t,{target:a},h){if(typeof a!="object"||a===null)return!1;let d=h||new Map,w=d.get(a);if(w!==void 0)return t.lua.lua_rawgeti(t.address,y,BigInt(w)),!0;try{let O=t.getTop()+1,D=(R,$)=>{t.lua.lua_createtable(t.address,R,$);let V=t.lua.luaL_ref(t.address,y);d.set(a,V),t.lua.lua_rawgeti(t.address,y,BigInt(V))};if(Array.isArray(a)){D(a.length,0);for(let R=0;R<a.length;R++)t.pushValue(R+1,d),t.pushValue(a[R],d),t.lua.lua_settable(t.address,O)}else{D(0,Object.getOwnPropertyNames(a).length);for(let R in a)t.pushValue(R,d),t.pushValue(a[R],d),t.lua.lua_settable(t.address,O)}}finally{if(h===void 0)for(let O of d.values())t.lua.luaL_unref(t.address,y,O)}return!0}readTableKeys(t,a){let h=[];for(t.lua.lua_pushnil(t.address);t.lua.lua_next(t.address,a);){let d=t.indexToString(-2);h.push(d),t.pop()}return h}readTableValues(t,a,h,d){let w=Array.isArray(d);for(t.lua.lua_pushnil(t.address);t.lua.lua_next(t.address,a);){let O=t.indexToString(-2),D=t.getValue(-1,void 0,h);w?d.push(D):d[O]=D,t.pop()}}}function Qt(k){return new Zt(k)}function er(k){return new _(k,{reference:!0})}class nr extends Q{constructor(t){if(super(t,"js_userdata"),this.gcPointer=t.lua.module.addFunction(a=>{let h=t.lua.luaL_checkudata(a,1,this.name),d=t.lua.module.getValue(h,"*");return t.lua.unref(d),m.LuaReturn.Ok},"ii"),t.lua.luaL_newmetatable(t.address,this.name)){let a=t.lua.lua_gettop(t.address);t.lua.lua_pushstring(t.address,"protected metatable"),t.lua.lua_setfield(t.address,a,"__metatable"),t.lua.lua_pushcclosure(t.address,this.gcPointer,0),t.lua.lua_setfield(t.address,a,"__gc")}t.lua.lua_pop(t.address,1)}isType(t,a,h,d){return h===m.LuaType.Userdata&&d===this.name}getValue(t,a){let h=t.lua.lua_touserdata(t.address,a),d=t.lua.module.getValue(h,"*");return t.lua.getRef(d)}pushValue(t,a){return a.options.reference?super.pushValue(t,a):!1}close(){this.thread.lua.module.removeFunction(this.gcPointer)}}function tr(k){return new nr(k)}class Gn{constructor(t,{openStandardLibs:a=!0,injectObjects:h=!1,enableProxy:d=!0,traceAllocations:w=!1,functionTimeout:O=void 0}={}){this.cmodule=t,this.global=new re(this.cmodule,w),this.global.registerTypeExtension(0,Qt(this.global)),this.global.registerTypeExtension(0,Wt(this.global,{functionTimeout:O})),this.global.registerTypeExtension(1,Xt(this.global,h)),h&&this.global.registerTypeExtension(5,Yt(this.global)),d?this.global.registerTypeExtension(3,Jt(this.global)):this.global.registerTypeExtension(1,fe(this.global,h)),this.global.registerTypeExtension(4,tr(this.global)),a&&this.cmodule.luaL_openlibs(this.global.address)}doString(t){return this.callByteCode(a=>a.loadString(t))}doFile(t){return this.callByteCode(a=>a.loadFile(t))}doStringSync(t){return this.global.loadString(t),this.global.runSync()[0]}doFileSync(t){return this.global.loadFile(t),this.global.runSync()[0]}async callByteCode(t){let a=this.global.newThread(),h=this.global.getTop();try{t(a);let d=await a.run(0);return d.length>0?(this.cmodule.lua_xmove(a.address,this.global.address,d.length),this.global.getValue(this.global.getTop()-d.length+1)):void 0}finally{this.global.remove(h)}}}var rr=(()=>{var k=typeof document>"u"&&typeof location>"u"?qe("url").pathToFileURL(__filename).href:typeof document>"u"?location.href:s&&s.src||new URL("index.js",document.baseURI).href;return(async function(t={}){var a=t,h,d;a.ready=new Promise((e,n)=>{h=e,d=n}),"_malloc _free _realloc _luaL_checkversion_ _luaL_getmetafield _luaL_callmeta _luaL_tolstring _luaL_argerror _luaL_typeerror _luaL_checklstring _luaL_optlstring _luaL_checknumber _luaL_optnumber _luaL_checkinteger _luaL_optinteger _luaL_checkstack _luaL_checktype _luaL_checkany _luaL_newmetatable _luaL_setmetatable _luaL_testudata _luaL_checkudata _luaL_where _luaL_fileresult _luaL_execresult _luaL_ref _luaL_unref _luaL_loadfilex _luaL_loadbufferx _luaL_loadstring _luaL_newstate _luaL_len _luaL_addgsub _luaL_gsub _luaL_setfuncs _luaL_getsubtable _luaL_traceback _luaL_requiref _luaL_buffinit _luaL_prepbuffsize _luaL_addlstring _luaL_addstring _luaL_addvalue _luaL_pushresult _luaL_pushresultsize _luaL_buffinitsize _lua_newstate _lua_close _lua_newthread _lua_resetthread _lua_atpanic _lua_version _lua_absindex _lua_gettop _lua_settop _lua_pushvalue _lua_rotate _lua_copy _lua_checkstack _lua_xmove _lua_isnumber _lua_isstring _lua_iscfunction _lua_isinteger _lua_isuserdata _lua_type _lua_typename _lua_tonumberx _lua_tointegerx _lua_toboolean _lua_tolstring _lua_rawlen _lua_tocfunction _lua_touserdata _lua_tothread _lua_topointer _lua_arith _lua_rawequal _lua_compare _lua_pushnil _lua_pushnumber _lua_pushinteger _lua_pushlstring _lua_pushstring _lua_pushcclosure _lua_pushboolean _lua_pushlightuserdata _lua_pushthread _lua_getglobal _lua_gettable _lua_getfield _lua_geti _lua_rawget _lua_rawgeti _lua_rawgetp _lua_createtable _lua_newuserdatauv _lua_getmetatable _lua_getiuservalue _lua_setglobal _lua_settable _lua_setfield _lua_seti _lua_rawset _lua_rawseti _lua_rawsetp _lua_setmetatable _lua_setiuservalue _lua_callk _lua_pcallk _lua_load _lua_dump _lua_yieldk _lua_resume _lua_status _lua_isyieldable _lua_setwarnf _lua_warning _lua_error _lua_next _lua_concat _lua_len _lua_stringtonumber _lua_getallocf _lua_setallocf _lua_toclose _lua_closeslot _lua_getstack _lua_getinfo _lua_getlocal _lua_setlocal _lua_getupvalue _lua_setupvalue _lua_upvalueid _lua_upvaluejoin _lua_sethook _lua_gethook _lua_gethookmask _lua_gethookcount _lua_setcstacklimit _luaopen_base _luaopen_coroutine _luaopen_table _luaopen_io _luaopen_os _luaopen_string _luaopen_utf8 _luaopen_math _luaopen_debug _luaopen_package _luaL_openlibs _memory ___indirect_function_table _fflush onRuntimeInitialized".split(" ").forEach(e=>{Object.getOwnPropertyDescriptor(a.ready,e)||Object.defineProperty(a.ready,e,{get:()=>X("You are getting "+e+" on the Promise object, instead of the instance. Use .then() to get called back with the instance, see the MODULARIZE docs in src/settings.js"),set:()=>X("You are setting "+e+" on the Promise object, instead of the instance. Use .then() to get called back with the instance, see the MODULARIZE docs in src/settings.js")})});var w=Object.assign({},a),O="./this.program",D=(e,n)=>{throw n},R=typeof window=="object",$=typeof importScripts=="function",V=typeof process=="object"&&typeof process.versions=="object"&&typeof process.versions.node=="string",H=!R&&!V&&!$;if(a.ENVIRONMENT)throw Error("Module.ENVIRONMENT has been deprecated. To force the environment, use the ENVIRONMENT compile-time option (for example, -sENVIRONMENT=web or -sENVIRONMENT=node)");var q="",Se,Me,Fe;if(V){if(typeof process>"u"||!process.release||process.release.name!=="node")throw Error("not compiled for this environment (did you build to HTML and try to run it not on the web, or set ENVIRONMENT to something - like node - and run it someplace else - like on the web?)");var Yn=process.versions.node,ze=Yn.split(".").slice(0,3);if(ze=1e4*ze[0]+100*ze[1]+1*ze[2].split("-")[0],16e4>ze)throw Error("This emscripten-generated code requires node v16.0.0 (detected v"+Yn+")");let{createRequire:e}=await import("module");var Oe=e(typeof document>"u"&&typeof location>"u"?qe("url").pathToFileURL(__filename).href:typeof document>"u"?location.href:s&&s.src||new URL("index.js",document.baseURI).href),_n=Oe("fs"),mn=Oe("path");$?q=mn.dirname(q)+"/":q=Oe("url").fileURLToPath(new URL("./",typeof document>"u"&&typeof location>"u"?qe("url").pathToFileURL(__filename).href:typeof document>"u"?location.href:s&&s.src||new URL("index.js",document.baseURI).href)),Se=(n,r)=>(n=We(n)?new URL(n):mn.normalize(n),_n.readFileSync(n,r?void 0:"utf8")),Fe=n=>(n=Se(n,!0),n.buffer||(n=new Uint8Array(n)),T(n.buffer),n),Me=(n,r,i,u=!0)=>{n=We(n)?new URL(n):mn.normalize(n),_n.readFile(n,u?void 0:"utf8",(f,b)=>{f?i(f):r(u?b.buffer:b)})},!a.thisProgram&&1<process.argv.length&&(O=process.argv[1].replace(/\\/g,"/")),process.argv.slice(2),D=(n,r)=>{throw process.exitCode=n,r},a.inspect=()=>"[Emscripten Module object]"}else if(H){if(typeof process=="object"&&typeof Oe=="function"||typeof window=="object"||typeof importScripts=="function")throw Error("not compiled for this environment (did you build to HTML and try to run it not on the web, or set ENVIRONMENT to something - like node - and run it someplace else - like on the web?)");typeof read<"u"&&(Se=read),Fe=e=>typeof readbuffer=="function"?new Uint8Array(readbuffer(e)):(e=read(e,"binary"),T(typeof e=="object"),e),Me=(e,n)=>{setTimeout(()=>n(Fe(e)))},typeof clearTimeout>"u"&&(globalThis.clearTimeout=()=>{}),typeof setTimeout>"u"&&(globalThis.setTimeout=e=>typeof e=="function"?e():X()),typeof quit=="function"&&(D=(e,n)=>{throw setTimeout(()=>{if(!(n instanceof ot)){let r=n;n&&typeof n=="object"&&n.stack&&(r=[n,n.stack]),K(`exiting due to exception: ${r}`)}quit(e)}),n}),typeof print<"u"&&(typeof console>"u"&&(console={}),console.log=print,console.warn=console.error=typeof printErr<"u"?printErr:print)}else if(R||$){if($?q=self.location.href:typeof document<"u"&&document.currentScript&&(q=document.currentScript.src),k&&(q=k),q.indexOf("blob:")!==0?q=q.substr(0,q.replace(/[?#].*/,"").lastIndexOf("/")+1):q="",typeof window!="object"&&typeof importScripts!="function")throw Error("not compiled for this environment (did you build to HTML and try to run it not on the web, or set ENVIRONMENT to something - like node - and run it someplace else - like on the web?)");Se=e=>{var n=new XMLHttpRequest;return n.open("GET",e,!1),n.send(null),n.responseText},$&&(Fe=e=>{var n=new XMLHttpRequest;return n.open("GET",e,!1),n.responseType="arraybuffer",n.send(null),new Uint8Array(n.response)}),Me=(e,n,r)=>{var i=new XMLHttpRequest;i.open("GET",e,!0),i.responseType="arraybuffer",i.onload=()=>{i.status==200||i.status==0&&i.response?n(i.response):r()},i.onerror=r,i.send(null)}}else throw Error("environment detection error");var Ae=console.log.bind(console),K=console.error.bind(console);Object.assign(a,w),w=null,C("ENVIRONMENT"),C("GL_MAX_TEXTURE_IMAGE_UNITS"),C("SDL_canPlayWithWebAudio"),C("SDL_numSimultaneouslyQueuedBuffers"),C("INITIAL_MEMORY"),C("wasmMemory"),C("arguments"),C("buffer"),C("canvas"),C("doNotCaptureKeyboard"),C("dynamicLibraries"),C("elementPointerLock"),C("extraStackTrace"),C("forcedAspectRatio"),C("instantiateWasm"),C("keyboardListeningElement"),C("freePreloadedMediaOnUse"),C("loadSplitModule"),C("logReadFiles"),C("mainScriptUrlOrBlob"),C("mem"),C("monitorRunDependencies"),C("noExitRuntime"),C("noInitialRun"),C("onAbort"),C("onCustomMessage"),C("onExit"),C("onFree"),C("onFullScreen"),C("onMalloc"),C("onRealloc"),C("onRuntimeInitialized"),C("postMainLoop"),C("postRun"),C("preInit"),C("preMainLoop"),C("preinitializedWebGLContext"),C("memoryInitializerRequest"),C("preloadPlugins"),C("print"),C("printErr"),C("quit"),C("setStatus"),C("statusMessage"),C("stderr"),C("stdin"),C("stdout"),C("thisProgram"),C("wasm"),C("wasmBinary"),C("websocket"),C("fetchSettings"),pe("arguments","arguments_"),pe("thisProgram","thisProgram"),pe("quit","quit_"),T(typeof a.memoryInitializerPrefixURL>"u","Module.memoryInitializerPrefixURL option was removed, use Module.locateFile instead"),T(typeof a.pthreadMainPrefixURL>"u","Module.pthreadMainPrefixURL option was removed, use Module.locateFile instead"),T(typeof a.cdInitializerPrefixURL>"u","Module.cdInitializerPrefixURL option was removed, use Module.locateFile instead"),T(typeof a.filePackagePrefixURL>"u","Module.filePackagePrefixURL option was removed, use Module.locateFile instead"),T(typeof a.read>"u","Module.read option was removed (modify read_ in JS)"),T(typeof a.readAsync>"u","Module.readAsync option was removed (modify readAsync in JS)"),T(typeof a.readBinary>"u","Module.readBinary option was removed (modify readBinary in JS)"),T(typeof a.setWindowTitle>"u","Module.setWindowTitle option was removed (modify emscripten_set_window_title in JS)"),T(typeof a.TOTAL_MEMORY>"u","Module.TOTAL_MEMORY has been renamed Module.INITIAL_MEMORY"),pe("asm","wasmExports"),pe("read","read_"),pe("readAsync","readAsync"),pe("readBinary","readBinary"),pe("setWindowTitle","setWindowTitle"),T(!H,"shell environment detected but not enabled at build time.  Add 'shell' to `-sENVIRONMENT` to enable."),pe("wasmBinary","wasmBinary"),typeof WebAssembly!="object"&&X("no native wasm support detected");var Ve,$e=!1;function T(e,n){e||X("Assertion failed"+(n?": "+n:""))}var ee,Je,Ie,A,Y,gn,Ze,bn;function qn(){var e=Ve.buffer;a.HEAP8=ee=new Int8Array(e),a.HEAP16=Ie=new Int16Array(e),a.HEAPU8=Je=new Uint8Array(e),a.HEAPU16=new Uint16Array(e),a.HEAP32=A=new Int32Array(e),a.HEAPU32=Y=new Uint32Array(e),a.HEAPF32=gn=new Float32Array(e),a.HEAPF64=bn=new Float64Array(e),a.HEAP64=Ze=new BigInt64Array(e),a.HEAPU64=new BigUint64Array(e)}T(!a.STACK_SIZE,"STACK_SIZE can no longer be set at runtime.  Use -sSTACK_SIZE at link time"),T(typeof Int32Array<"u"&&typeof Float64Array<"u"&&Int32Array.prototype.subarray!=null&&Int32Array.prototype.set!=null,"JS engine does not provide full typed array support"),T(!a.wasmMemory,"Use of `wasmMemory` detected.  Use -sIMPORTED_MEMORY to define wasmMemory externally"),T(!a.INITIAL_MEMORY,"Detected runtime INITIAL_MEMORY setting.  Use -sIMPORTED_MEMORY to define wasmMemory dynamically");function wn(){if(!$e){var e=jn();e==0&&(e+=4);var n=Y[e>>2],r=Y[e+4>>2];n==34821223&&r==2310721022||X(`Stack overflow! Stack cookie has been overwritten at ${Ge(e)}, expected hex dwords 0x89BACDFE and 0x2135467, but received ${Ge(r)} ${Ge(n)}`),Y[0]!=1668509029&&X("Runtime error: The application has corrupted its heap memory area (address zero)!")}}var Xn=new Int16Array(1),Kn=new Int8Array(Xn.buffer);if(Xn[0]=25459,Kn[0]!==115||Kn[1]!==99)throw"Runtime error: expected the system to be little-endian! (Run with -sSUPPORT_BIG_ENDIAN to bypass)";var yn=[],vn=[],Jn=[],kn=!1;T(Math.imul,"This browser does not support Math.imul(), build with LEGACY_VM_SUPPORT or POLYFILL_OLD_MATH_FUNCTIONS to add in a polyfill"),T(Math.fround,"This browser does not support Math.fround(), build with LEGACY_VM_SUPPORT or POLYFILL_OLD_MATH_FUNCTIONS to add in a polyfill"),T(Math.clz32,"This browser does not support Math.clz32(), build with LEGACY_VM_SUPPORT or POLYFILL_OLD_MATH_FUNCTIONS to add in a polyfill"),T(Math.trunc,"This browser does not support Math.trunc(), build with LEGACY_VM_SUPPORT or POLYFILL_OLD_MATH_FUNCTIONS to add in a polyfill");var Be=0,we=null,He=null,Re={};function Zn(e){for(var n=e;;){if(!Re[e])return e;e=n+Math.random()}}function xn(e){Be++,e?(T(!Re[e]),Re[e]=1,we===null&&typeof setInterval<"u"&&(we=setInterval(()=>{if($e)clearInterval(we),we=null;else{var n=!1,r;for(r in Re)n||(n=!0,K("still waiting on run dependencies:")),K(`dependency: ${r}`);n&&K("(end of list)")}},1e4))):K("warning: run dependency added without ID")}function Qe(e){Be--,e?(T(Re[e]),delete Re[e]):K("warning: run dependency removed without ID"),Be==0&&(we!==null&&(clearInterval(we),we=null),He&&(e=He,He=null,e()))}function X(e){throw e="Aborted("+e+")",K(e),$e=!0,e=new WebAssembly.RuntimeError(e),d(e),e}var Qn=e=>e.startsWith("data:application/octet-stream;base64,"),We=e=>e.startsWith("file://");function p(e){return function(){T(kn,`native function \`${e}\` called before runtime initialization`);var n=Le[e];return T(n,`exported native function \`${e}\` not found`),n.apply(null,arguments)}}var be;if(a.locateFile){if(be="glue.wasm",!Qn(be)){var et=be;be=a.locateFile?a.locateFile(et,q):q+et}}else be=new URL("glue.wasm",typeof document>"u"&&typeof location>"u"?qe("url").pathToFileURL(__filename).href:typeof document>"u"?location.href:s&&s.src||new URL("index.js",document.baseURI).href).href;function nt(e){if(Fe)return Fe(e);throw"both async and sync fetching of the wasm failed"}function or(e){if(R||$){if(typeof fetch=="function"&&!We(e))return fetch(e,{credentials:"same-origin"}).then(n=>{if(!n.ok)throw"failed to load wasm binary file at '"+e+"'";return n.arrayBuffer()}).catch(()=>nt(e));if(Me)return new Promise((n,r)=>{Me(e,i=>n(new Uint8Array(i)),r)})}return Promise.resolve().then(()=>nt(e))}function tt(e,n,r){return or(e).then(i=>WebAssembly.instantiate(i,n)).then(i=>i).then(r,i=>{K(`failed to asynchronously prepare wasm: ${i}`),We(be)&&K(`warning: Loading from a file URI (${be}) is not supported in most browsers. See https://emscripten.org/docs/getting_started/FAQ.html#how-do-i-run-a-local-webserver-for-testing-why-does-my-program-stall-in-downloading-or-preparing`),X(i)})}function sr(e,n){var r=be;return typeof WebAssembly.instantiateStreaming!="function"||Qn(r)||We(r)||V||typeof fetch!="function"?tt(r,e,n):fetch(r,{credentials:"same-origin"}).then(i=>WebAssembly.instantiateStreaming(i,e).then(n,function(u){return K(`wasm streaming compile failed: ${u}`),K("falling back to ArrayBuffer instantiation"),tt(r,e,n)}))}function pe(e,n){Object.getOwnPropertyDescriptor(a,e)||Object.defineProperty(a,e,{configurable:!0,get(){X(`\`Module.${e}\` has been replaced by \`${n}\` (the initial value can be provided on Module, but after startup the value is only looked for on a local variable of that name)`)}})}function C(e){Object.getOwnPropertyDescriptor(a,e)&&X(`\`Module.${e}\` was supplied but \`${e}\` not included in INCOMING_MODULE_JS_API`)}function rt(e){return e==="FS_createPath"||e==="FS_createDataFile"||e==="FS_createPreloadedFile"||e==="FS_unlink"||e==="addRunDependency"||e==="FS_createLazyFile"||e==="FS_createDevice"||e==="removeRunDependency"}function at(e,n){typeof globalThis<"u"&&Object.defineProperty(globalThis,e,{configurable:!0,get(){Ce(`\`${e}\` is not longer defined by emscripten. ${n}`)}})}at("buffer","Please use HEAP8.buffer or wasmMemory.buffer"),at("asm","Please use wasmExports instead");function it(e){Object.getOwnPropertyDescriptor(a,e)||Object.defineProperty(a,e,{configurable:!0,get(){var n=`'${e}' was not exported. add it to EXPORTED_RUNTIME_METHODS (see the Emscripten FAQ)`;rt(e)&&(n+=". Alternatively, forcing filesystem support (-sFORCE_FILESYSTEM) can export this for you"),X(n)}})}function ot(e){this.name="ExitStatus",this.message=`Program terminated with exit(${e})`,this.status=e}var Ge=e=>(T(typeof e=="number"),"0x"+(e>>>0).toString(16).padStart(8,"0")),Ce=e=>{en||(en={}),en[e]||(en[e]=1,V&&(e="warning: "+e),K(e))},en,st=(e,n)=>{for(var r=0,i=e.length-1;0<=i;i--){var u=e[i];u==="."?e.splice(i,1):u===".."?(e.splice(i,1),r++):r&&(e.splice(i,1),r--)}if(n)for(;r;r--)e.unshift("..");return e},_e=e=>{var n=e.charAt(0)==="/",r=e.substr(-1)==="/";return(e=st(e.split("/").filter(i=>!!i),!n).join("/"))||n||(e="."),e&&r&&(e+="/"),(n?"/":"")+e},En=e=>{var n=/^(\/?|)([\s\S]*?)((?:\.{1,2}|[^\/]+?|)(\.[^.\/]*|))(?:[\/]*)$/.exec(e).slice(1);return e=n[0],n=n[1],!e&&!n?".":(n&&(n=n.substr(0,n.length-1)),e+n)},ye=e=>{if(e==="/")return"/";e=_e(e),e=e.replace(/\/$/,"");var n=e.lastIndexOf("/");return n===-1?e:e.substr(n+1)},lr=(e,n)=>_e(e+"/"+n),ur=()=>{if(typeof crypto=="object"&&typeof crypto.getRandomValues=="function")return r=>crypto.getRandomValues(r);if(V)try{var e=Oe("crypto");if(e.randomFillSync)return r=>e.randomFillSync(r);var n=e.randomBytes;return r=>(r.set(n(r.byteLength)),r)}catch{}X("no cryptographic support found for randomDevice. consider polyfilling it if you want to use something insecure like Math.random(), e.g. put this in a --pre-js: var crypto = { getRandomValues: (array) => { for (var i = 0; i < array.length; i++) array[i] = (Math.random()*256)|0 } };")},lt=e=>(lt=ur())(e);function ve(){for(var e="",n=!1,r=arguments.length-1;-1<=r&&!n;r--){if(n=0<=r?arguments[r]:l.cwd(),typeof n!="string")throw new TypeError("Arguments to path.resolve must be strings");if(!n)return"";e=n+"/"+e,n=n.charAt(0)==="/"}return e=st(e.split("/").filter(i=>!!i),!n).join("/"),(n?"/":"")+e||"."}var ut=(e,n)=>{function r(b){for(var S=0;S<b.length&&b[S]==="";S++);for(var j=b.length-1;0<=j&&b[j]==="";j--);return S>j?[]:b.slice(S,j-S+1)}e=ve(e).substr(1),n=ve(n).substr(1),e=r(e.split("/")),n=r(n.split("/"));for(var i=Math.min(e.length,n.length),u=i,f=0;f<i;f++)if(e[f]!==n[f]){u=f;break}for(i=[],f=u;f<e.length;f++)i.push("..");return i=i.concat(n.slice(u)),i.join("/")},ct=typeof TextDecoder<"u"?new TextDecoder("utf8"):void 0,Pe=(e,n)=>{for(var r=n+NaN,i=n;e[i]&&!(i>=r);)++i;if(16<i-n&&e.buffer&&ct)return ct.decode(e.subarray(n,i));for(r="";n<i;){var u=e[n++];if(u&128){var f=e[n++]&63;if((u&224)==192)r+=String.fromCharCode((u&31)<<6|f);else{var b=e[n++]&63;(u&240)==224?u=(u&15)<<12|f<<6|b:((u&248)!=240&&Ce("Invalid UTF-8 leading byte "+Ge(u)+" encountered when deserializing a UTF-8 string in wasm memory to a JS string!"),u=(u&7)<<18|f<<12|b<<6|e[n++]&63),65536>u?r+=String.fromCharCode(u):(u-=65536,r+=String.fromCharCode(55296|u>>10,56320|u&1023))}}else r+=String.fromCharCode(u)}return r},Tn=[],Ne=e=>{for(var n=0,r=0;r<e.length;++r){var i=e.charCodeAt(r);127>=i?n++:2047>=i?n+=2:55296<=i&&57343>=i?(n+=4,++r):n+=3}return n},Ln=(e,n,r,i)=>{if(T(typeof e=="string",`stringToUTF8Array expects a string (got ${typeof e})`),!(0<i))return 0;var u=r;i=r+i-1;for(var f=0;f<e.length;++f){var b=e.charCodeAt(f);if(55296<=b&&57343>=b){var S=e.charCodeAt(++f);b=65536+((b&1023)<<10)|S&1023}if(127>=b){if(r>=i)break;n[r++]=b}else{if(2047>=b){if(r+1>=i)break;n[r++]=192|b>>6}else{if(65535>=b){if(r+2>=i)break;n[r++]=224|b>>12}else{if(r+3>=i)break;1114111<b&&Ce("Invalid Unicode code point "+Ge(b)+" encountered when serializing a JS string to a UTF-8 string in wasm memory! (Valid unicode code points should be in range 0-0x10FFFF)."),n[r++]=240|b>>18,n[r++]=128|b>>12&63}n[r++]=128|b>>6&63}n[r++]=128|b&63}}return n[r]=0,r-u};function nn(e,n){var r=Array(Ne(e)+1);return e=Ln(e,r,0,r.length),n&&(r.length=e),r}var Sn=[];function dt(e,n){Sn[e]={input:[],output:[],K:n},Fn(e,cr)}var cr={open(e){var n=Sn[e.node.rdev];if(!n)throw new l.g(43);e.tty=n,e.seekable=!1},close(e){e.tty.K.fsync(e.tty)},fsync(e){e.tty.K.fsync(e.tty)},read(e,n,r,i){if(!e.tty||!e.tty.K.ra)throw new l.g(60);for(var u=0,f=0;f<i;f++){try{var b=e.tty.K.ra(e.tty)}catch{throw new l.g(29)}if(b===void 0&&u===0)throw new l.g(6);if(b==null)break;u++,n[r+f]=b}return u&&(e.node.timestamp=Date.now()),u},write(e,n,r,i){if(!e.tty||!e.tty.K.ia)throw new l.g(60);try{for(var u=0;u<i;u++)e.tty.K.ia(e.tty,n[r+u])}catch{throw new l.g(29)}return i&&(e.node.timestamp=Date.now()),u}},dr={ra(){e:{if(!Tn.length){var e=null;if(V){var n=Buffer.alloc(256),r=0,i=process.stdin.fd;try{r=_n.readSync(i,n)}catch(u){if(u.toString().includes("EOF"))r=0;else throw u}0<r?e=n.slice(0,r).toString("utf-8"):e=null}else typeof window<"u"&&typeof window.prompt=="function"?(e=window.prompt("Input: "),e!==null&&(e+=`
`)):typeof readline=="function"&&(e=readline(),e!==null&&(e+=`
`));if(!e){e=null;break e}Tn=nn(e,!0)}e=Tn.shift()}return e},ia(e,n){n===null||n===10?(Ae(Pe(e.output,0)),e.output=[]):n!=0&&e.output.push(n)},fsync(e){e.output&&0<e.output.length&&(Ae(Pe(e.output,0)),e.output=[])},Ia(){return{ab:25856,cb:5,$a:191,bb:35387,Za:[3,28,127,21,4,0,1,0,17,19,26,0,18,15,23,22,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0]}},Ja(){return 0},Ka(){return[24,80]}},hr={ia(e,n){n===null||n===10?(K(Pe(e.output,0)),e.output=[]):n!=0&&e.output.push(n)},fsync(e){e.output&&0<e.output.length&&(K(Pe(e.output,0)),e.output=[])}},ht=()=>{X("internal error: mmapAlloc called but `emscripten_builtin_memalign` native symbol not exported")};function ft(e,n){var r=e.m?e.m.length:0;r>=n||(n=Math.max(n,r*(1048576>r?2:1.125)>>>0),r!=0&&(n=Math.max(n,256)),r=e.m,e.m=new Uint8Array(n),0<e.o&&e.m.set(r.subarray(0,e.o),0))}var z={G:null,s(){return z.createNode(null,"/",16895,0)},createNode(e,n,r,i){if((r&61440)===24576||l.isFIFO(r))throw new l.g(63);return z.G||(z.G={dir:{node:{C:z.h.C,v:z.h.v,lookup:z.h.lookup,J:z.h.J,rename:z.h.rename,unlink:z.h.unlink,rmdir:z.h.rmdir,readdir:z.h.readdir,symlink:z.h.symlink},stream:{D:z.l.D}},file:{node:{C:z.h.C,v:z.h.v},stream:{D:z.l.D,read:z.l.read,write:z.l.write,T:z.l.T,S:z.l.S,V:z.l.V}},link:{node:{C:z.h.C,v:z.h.v,readlink:z.h.readlink},stream:{}},na:{node:{C:z.h.C,v:z.h.v},stream:l.Da}}),r=l.createNode(e,n,r,i),te(r.mode)?(r.h=z.G.dir.node,r.l=z.G.dir.stream,r.m={}):l.isFile(r.mode)?(r.h=z.G.file.node,r.l=z.G.file.stream,r.o=0,r.m=null):(r.mode&61440)===40960?(r.h=z.G.link.node,r.l=z.G.link.stream):(r.mode&61440)===8192&&(r.h=z.G.na.node,r.l=z.G.na.stream),r.timestamp=Date.now(),e&&(e.m[n]=r,e.timestamp=r.timestamp),r},lb(e){return e.m?e.m.subarray?e.m.subarray(0,e.o):new Uint8Array(e.m):new Uint8Array(0)},h:{C(e){var n={};return n.dev=(e.mode&61440)===8192?e.id:1,n.ino=e.id,n.mode=e.mode,n.nlink=1,n.uid=0,n.gid=0,n.rdev=e.rdev,te(e.mode)?n.size=4096:l.isFile(e.mode)?n.size=e.o:(e.mode&61440)===40960?n.size=e.link.length:n.size=0,n.atime=new Date(e.timestamp),n.mtime=new Date(e.timestamp),n.ctime=new Date(e.timestamp),n.Ba=4096,n.blocks=Math.ceil(n.size/n.Ba),n},v(e,n){if(n.mode!==void 0&&(e.mode=n.mode),n.timestamp!==void 0&&(e.timestamp=n.timestamp),n.size!==void 0&&(n=n.size,e.o!=n))if(n==0)e.m=null,e.o=0;else{var r=e.m;e.m=new Uint8Array(n),r&&e.m.set(r.subarray(0,Math.min(n,e.o))),e.o=n}},lookup(){throw l.da[44]},J(e,n,r,i){return z.createNode(e,n,r,i)},rename(e,n,r){if(te(e.mode)){try{var i=me(n,r)}catch{}if(i)for(var u in i.m)throw new l.g(55)}delete e.parent.m[e.name],e.parent.timestamp=Date.now(),e.name=r,n.m[r]=e,n.timestamp=e.parent.timestamp,e.parent=n},unlink(e,n){delete e.m[n],e.timestamp=Date.now()},rmdir(e,n){var r=me(e,n),i;for(i in r.m)throw new l.g(55);delete e.m[n],e.timestamp=Date.now()},readdir(e){var n=[".",".."],r;for(r in e.m)e.m.hasOwnProperty(r)&&n.push(r);return n},symlink(e,n,r){return e=z.createNode(e,n,41471,0),e.link=r,e},readlink(e){if((e.mode&61440)!==40960)throw new l.g(28);return e.link}},l:{read(e,n,r,i,u){var f=e.node.m;if(u>=e.node.o)return 0;if(e=Math.min(e.node.o-u,i),T(0<=e),8<e&&f.subarray)n.set(f.subarray(u,u+e),r);else for(i=0;i<e;i++)n[r+i]=f[u+i];return e},write(e,n,r,i,u,f){if(T(!(n instanceof ArrayBuffer)),n.buffer===ee.buffer&&(f=!1),!i)return 0;if(e=e.node,e.timestamp=Date.now(),n.subarray&&(!e.m||e.m.subarray)){if(f)return T(u===0,"canOwn must imply no weird position inside the file"),e.m=n.subarray(r,r+i),e.o=i;if(e.o===0&&u===0)return e.m=n.slice(r,r+i),e.o=i;if(u+i<=e.o)return e.m.set(n.subarray(r,r+i),u),i}if(ft(e,u+i),e.m.subarray&&n.subarray)e.m.set(n.subarray(r,r+i),u);else for(f=0;f<i;f++)e.m[u+f]=n[r+f];return e.o=Math.max(e.o,u+i),i},D(e,n,r){if(r===1?n+=e.position:r===2&&l.isFile(e.node.mode)&&(n+=e.node.o),0>n)throw new l.g(28);return n},T(e,n,r){ft(e.node,n+r),e.node.o=Math.max(e.node.o,n+r)},S(e,n,r,i,u){if(!l.isFile(e.node.mode))throw new l.g(43);if(e=e.node.m,u&2||e.buffer!==ee.buffer){if((0<r||r+n<e.length)&&(e.subarray?e=e.subarray(r,r+n):e=Array.prototype.slice.call(e,r,r+n)),r=!0,n=ht(),!n)throw new l.g(48);ee.set(e,n)}else r=!1,n=e.byteOffset;return{Ra:n,Aa:r}},V(e,n,r,i){return z.l.write(e,n,0,i,r,!1),0}}},fr=(e,n,r)=>{var i=Zn(`al ${e}`);Me(e,u=>{T(u,`Loading data file "${e}" failed (no arrayBuffer).`),n(new Uint8Array(u)),i&&Qe(i)},()=>{if(r)r();else throw`Loading data file "${e}" failed.`}),i&&xn(i)},pr=[],_r=(e,n,r,i)=>{typeof Browser<"u"&&Browser.R();var u=!1;return pr.forEach(f=>{!u&&f.canHandle(n)&&(f.handle(e,n,r,i),u=!0)}),u},Mn=(e,n)=>{var r=0;return e&&(r|=365),n&&(r|=146),r},mr={0:"Success",1:"Arg list too long",2:"Permission denied",3:"Address already in use",4:"Address not available",5:"Address family not supported by protocol family",6:"No more processes",7:"Socket already connected",8:"Bad file number",9:"Trying to read unreadable message",10:"Mount device busy",11:"Operation canceled",12:"No children",13:"Connection aborted",14:"Connection refused",15:"Connection reset by peer",16:"File locking deadlock error",17:"Destination address required",18:"Math arg out of domain of func",19:"Quota exceeded",20:"File exists",21:"Bad address",22:"File too large",23:"Host is unreachable",24:"Identifier removed",25:"Illegal byte sequence",26:"Connection already in progress",27:"Interrupted system call",28:"Invalid argument",29:"I/O error",30:"Socket is already connected",31:"Is a directory",32:"Too many symbolic links",33:"Too many open files",34:"Too many links",35:"Message too long",36:"Multihop attempted",37:"File or path name too long",38:"Network interface is not configured",39:"Connection reset by network",40:"Network is unreachable",41:"Too many open files in system",42:"No buffer space available",43:"No such device",44:"No such file or directory",45:"Exec format error",46:"No record locks available",47:"The link has been severed",48:"Not enough core",49:"No message of desired type",50:"Protocol not available",51:"No space left on device",52:"Function not implemented",53:"Socket is not connected",54:"Not a directory",55:"Directory not empty",56:"State not recoverable",57:"Socket operation on non-socket",59:"Not a typewriter",60:"No such device or address",61:"Value too large for defined data type",62:"Previous owner died",63:"Not super-user",64:"Broken pipe",65:"Protocol error",66:"Unknown protocol",67:"Protocol wrong type for socket",68:"Math result not representable",69:"Read only file system",70:"Illegal seek",71:"No such process",72:"Stale file handle",73:"Connection timed out",74:"Text file busy",75:"Cross-device link",100:"Device not a stream",101:"Bad font file fmt",102:"Invalid slot",103:"Invalid request code",104:"No anode",105:"Block device required",106:"Channel number out of range",107:"Level 3 halted",108:"Level 3 reset",109:"Link number out of range",110:"Protocol driver not attached",111:"No CSI structure available",112:"Level 2 halted",113:"Invalid exchange",114:"Invalid request descriptor",115:"Exchange full",116:"No data (for no delay io)",117:"Timer expired",118:"Out of streams resources",119:"Machine is not on the network",120:"Package not installed",121:"The object is remote",122:"Advertise error",123:"Srmount error",124:"Communication error on send",125:"Cross mount point (not really error)",126:"Given log. name not unique",127:"f.d. invalid for this operation",128:"Remote address changed",129:"Can   access a needed shared lib",130:"Accessing a corrupted shared lib",131:".lib section in a.out corrupted",132:"Attempting to link in too many libs",133:"Attempting to exec a shared library",135:"Streams pipe error",136:"Too many users",137:"Socket type not supported",138:"Not supported",139:"Protocol family not supported",140:"Can't send after socket shutdown",141:"Too many references",142:"Host is down",148:"No medium (in tape drive)",156:"Level 2 not synchronized"},pt={EPERM:63,ENOENT:44,ESRCH:71,EINTR:27,EIO:29,ENXIO:60,E2BIG:1,ENOEXEC:45,EBADF:8,ECHILD:12,EAGAIN:6,EWOULDBLOCK:6,ENOMEM:48,EACCES:2,EFAULT:21,ENOTBLK:105,EBUSY:10,EEXIST:20,EXDEV:75,ENODEV:43,ENOTDIR:54,EISDIR:31,EINVAL:28,ENFILE:41,EMFILE:33,ENOTTY:59,ETXTBSY:74,EFBIG:22,ENOSPC:51,ESPIPE:70,EROFS:69,EMLINK:34,EPIPE:64,EDOM:18,ERANGE:68,ENOMSG:49,EIDRM:24,ECHRNG:106,EL2NSYNC:156,EL3HLT:107,EL3RST:108,ELNRNG:109,EUNATCH:110,ENOCSI:111,EL2HLT:112,EDEADLK:16,ENOLCK:46,EBADE:113,EBADR:114,EXFULL:115,ENOANO:104,EBADRQC:103,EBADSLT:102,EDEADLOCK:16,EBFONT:101,ENOSTR:100,ENODATA:116,ETIME:117,ENOSR:118,ENONET:119,ENOPKG:120,EREMOTE:121,ENOLINK:47,EADV:122,ESRMNT:123,ECOMM:124,EPROTO:65,EMULTIHOP:36,EDOTDOT:125,EBADMSG:9,ENOTUNIQ:126,EBADFD:127,EREMCHG:128,ELIBACC:129,ELIBBAD:130,ELIBSCN:131,ELIBMAX:132,ELIBEXEC:133,ENOSYS:52,ENOTEMPTY:55,ENAMETOOLONG:37,ELOOP:32,EOPNOTSUPP:138,EPFNOSUPPORT:139,ECONNRESET:15,ENOBUFS:42,EAFNOSUPPORT:5,EPROTOTYPE:67,ENOTSOCK:57,ENOPROTOOPT:50,ESHUTDOWN:140,ECONNREFUSED:14,EADDRINUSE:3,ECONNABORTED:13,ENETUNREACH:40,ENETDOWN:38,ETIMEDOUT:73,EHOSTDOWN:142,EHOSTUNREACH:23,EINPROGRESS:26,EALREADY:7,EDESTADDRREQ:17,EMSGSIZE:35,EPROTONOSUPPORT:66,ESOCKTNOSUPPORT:137,EADDRNOTAVAIL:4,ENETRESET:39,EISCONN:30,ENOTCONN:53,ETOOMANYREFS:141,EUSERS:136,EDQUOT:19,ESTALE:72,ENOTSUP:138,ENOMEDIUM:148,EILSEQ:25,EOVERFLOW:61,ECANCELED:11,ENOTRECOVERABLE:56,EOWNERDEAD:62,ESTRPIPE:135},gr=e=>e.replace(/\b_Z[\w\d_]+/g,function(n){return Ce("warning: build with -sDEMANGLE_SUPPORT to link in libcxxabi demangling"),n===n?n:n+" ["+n+"]"});function Fn(e,n){l.pa[e]={l:n}}function te(e){return(e&61440)===16384}function me(e,n){var r;if(r=(r=xe(e,"x"))?r:e.h.lookup?0:2)throw new l.g(r,e);for(r=l.F[On(e.id,n)];r;r=r.N){var i=r.name;if(r.parent.id===e.id&&i===n)return r}return l.lookup(e,n)}function J(e,n={}){if(e=ve(e),!e)return{path:"",node:null};if(n=Object.assign({ba:!0,ka:0},n),8<n.ka)throw new l.g(32);e=e.split("/").filter(b=>!!b);for(var r=l.root,i="/",u=0;u<e.length;u++){var f=u===e.length-1;if(f&&n.parent)break;if(r=me(r,e[u]),i=_e(i+"/"+e[u]),r.A&&(!f||f&&n.ba)&&(r=r.A.root),!f||n.B){for(f=0;(r.mode&61440)===40960;)if(r=l.readlink(i),i=ve(En(i),r),r=J(i,{ka:n.ka+1}).node,40<f++)throw new l.g(32)}}return{path:i,node:r}}function ke(e){for(var n;;){if(l.Z(e))return e=e.s.ua,n?e[e.length-1]!=="/"?`${e}/${n}`:e+n:e;n=n?`${e.name}/${n}`:e.name,e=e.parent}}function On(e,n){for(var r=0,i=0;i<n.length;i++)r=(r<<5)-r+n.charCodeAt(i)|0;return(e+r>>>0)%l.F.length}function _t(e){var n=On(e.parent.id,e.name);e.N=l.F[n],l.F[n]=e}function tn(e){var n=On(e.parent.id,e.name);if(l.F[n]===e)l.F[n]=e.N;else for(n=l.F[n];n;){if(n.N===e){n.N=e.N;break}n=n.N}}function mt(e){var n=["r","w","rw"][e&3];return e&512&&(n+="w"),n}function xe(e,n){if(l.ta)return 0;if(!n.includes("r")||e.mode&292){if(n.includes("w")&&!(e.mode&146)||n.includes("x")&&!(e.mode&73))return 2}else return 2;return 0}function An(e,n){try{return me(e,n),20}catch{}return xe(e,"wx")}function rn(e,n,r){try{var i=me(e,n)}catch(u){return u.u}if(e=xe(e,"wx"))return e;if(r){if(!te(i.mode))return 54;if(l.Z(i)||ke(i)===l.cwd())return 10}else if(te(i.mode))return 31;return 0}function br(){for(var e=0;e<=l.xa;e++)if(!l.streams[e])return e;throw new l.g(33)}function oe(e){if(e=l.qa(e),!e)throw new l.g(8);return e}function In(e,n=-1){return l.X||(l.X=function(){this.I={}},l.X.prototype={},Object.defineProperties(l.X.prototype,{object:{get(){return this.node},set(r){this.node=r}},flags:{get(){return this.I.flags},set(r){this.I.flags=r}},position:{get(){return this.I.position},set(r){this.I.position=r}}})),e=Object.assign(new l.X,e),n==-1&&(n=br()),e.fd=n,l.streams[n]=e}function gt(e){var n=[];for(e=[e];e.length;){var r=e.pop();n.push(r),e.push.apply(e,r.U)}return n}function an(e,n,r){return typeof r>"u"&&(r=n,n=438),l.J(e,n|8192,r)}function bt(){l.g||(l.g=function(e,n){this.name="ErrnoError",this.node=n,this.Sa=function(r){this.u=r;for(var i in pt)if(pt[i]===r){this.code=i;break}},this.Sa(e),this.message=mr[e],this.stack&&(Object.defineProperty(this,"stack",{value:Error().stack,writable:!0}),this.stack=gr(this.stack))},l.g.prototype=Error(),l.g.prototype.constructor=l.g,[44].forEach(e=>{l.da[e]=new l.g(e),l.da[e].stack="<generic error, no stack>"}))}function wt(e,n){try{var r=J(e,{B:!n});e=r.path}catch{}var i={Z:!1,exists:!1,error:0,name:null,path:null,object:null,Oa:!1,Qa:null,Pa:null};try{r=J(e,{parent:!0}),i.Oa=!0,i.Qa=r.path,i.Pa=r.node,i.name=ye(e),r=J(e,{B:!n}),i.exists=!0,i.path=r.path,i.object=r.node,i.name=r.node.name,i.Z=r.path==="/"}catch(u){i.error=u.u}return i}function wr(e,n,r,i){return e=typeof e=="string"?e:ke(e),n=_e(e+"/"+n),l.create(n,Mn(r,i))}function Rn(e){if(!(e.La||e.Ma||e.link||e.m)){if(typeof XMLHttpRequest<"u")throw Error("Lazy loading should have been performed (contents set) in createLazyFile, but it was not. Lazy loading only works in web workers. Use --embed-file or --preload-file in emcc on the main thread.");if(Se)try{e.m=nn(Se(e.url),!0),e.o=e.m.length}catch{throw new l.g(29)}else throw Error("Cannot load without read() or XMLHttpRequest.")}}var l={root:null,U:[],pa:{},streams:[],Na:1,F:null,oa:"/",Y:!1,ta:!0,g:null,da:{},Fa:null,W:0,createNode(e,n,r,i){return T(typeof e=="object"),e=new l.wa(e,n,r,i),_t(e),e},Z(e){return e===e.parent},isFile(e){return(e&61440)===32768},isFIFO(e){return(e&61440)===4096},isSocket(e){return(e&49152)===49152},xa:4096,qa:e=>l.streams[e],Da:{open(e){e.l=l.Ga(e.node.rdev).l,e.l.open&&e.l.open(e)},D(){throw new l.g(70)}},ha:e=>e>>8,nb:e=>e&255,M:(e,n)=>e<<8|n,Ga:e=>l.pa[e],va(e,n){function r(b){return T(0<l.W),l.W--,n(b)}function i(b){if(b){if(!i.Ea)return i.Ea=!0,r(b)}else++f>=u.length&&r(null)}typeof e=="function"&&(n=e,e=!1),l.W++,1<l.W&&K(`warning: ${l.W} FS.syncfs operations in flight at once, probably just doing extra work`);var u=gt(l.root.s),f=0;u.forEach(b=>{if(!b.type.va)return i(null);b.type.va(b,e,i)})},s(e,n,r){if(typeof e=="string")throw e;var i=r==="/",u=!r;if(i&&l.root)throw new l.g(10);if(!i&&!u){var f=J(r,{ba:!1});if(r=f.path,f=f.node,f.A)throw new l.g(10);if(!te(f.mode))throw new l.g(54)}return n={type:e,rb:n,ua:r,U:[]},e=e.s(n),e.s=n,n.root=e,i?l.root=e:f&&(f.A=n,f.s&&f.s.U.push(n)),e},xb(e){if(e=J(e,{ba:!1}),!e.node.A)throw new l.g(28);e=e.node;var n=e.A,r=gt(n);Object.keys(l.F).forEach(i=>{for(i=l.F[i];i;){var u=i.N;r.includes(i.s)&&tn(i),i=u}}),e.A=null,n=e.s.U.indexOf(n),T(n!==-1),e.s.U.splice(n,1)},lookup(e,n){return e.h.lookup(e,n)},J(e,n,r){var i=J(e,{parent:!0}).node;if(e=ye(e),!e||e==="."||e==="..")throw new l.g(28);var u=An(i,e);if(u)throw new l.g(u);if(!i.h.J)throw new l.g(63);return i.h.J(i,e,n,r)},create(e,n){return l.J(e,(n!==void 0?n:438)&4095|32768,0)},mkdir(e,n){return l.J(e,(n!==void 0?n:511)&1023|16384,0)},ob(e,n){e=e.split("/");for(var r="",i=0;i<e.length;++i)if(e[i]){r+="/"+e[i];try{l.mkdir(r,n)}catch(u){if(u.u!=20)throw u}}},symlink(e,n){if(!ve(e))throw new l.g(44);var r=J(n,{parent:!0}).node;if(!r)throw new l.g(44);n=ye(n);var i=An(r,n);if(i)throw new l.g(i);if(!r.h.symlink)throw new l.g(63);return r.h.symlink(r,n,e)},rename(e,n){var r=En(e),i=En(n),u=ye(e),f=ye(n),b=J(e,{parent:!0}),S=b.node;if(b=J(n,{parent:!0}),b=b.node,!S||!b)throw new l.g(44);if(S.s!==b.s)throw new l.g(75);var j=me(S,u);if(e=ut(e,i),e.charAt(0)!==".")throw new l.g(28);if(e=ut(n,r),e.charAt(0)!==".")throw new l.g(55);try{var M=me(b,f)}catch{}if(j!==M){if(n=te(j.mode),u=rn(S,u,n))throw new l.g(u);if(u=M?rn(b,f,n):An(b,f))throw new l.g(u);if(!S.h.rename)throw new l.g(63);if(j.A||M&&M.A)throw new l.g(10);if(b!==S&&(u=xe(S,"w")))throw new l.g(u);tn(j);try{S.h.rename(j,b,f)}catch(U){throw U}finally{_t(j)}}},rmdir(e){var n=J(e,{parent:!0}).node;e=ye(e);var r=me(n,e),i=rn(n,e,!0);if(i)throw new l.g(i);if(!n.h.rmdir)throw new l.g(63);if(r.A)throw new l.g(10);n.h.rmdir(n,e),tn(r)},readdir(e){if(e=J(e,{B:!0}).node,!e.h.readdir)throw new l.g(54);return e.h.readdir(e)},unlink(e){var n=J(e,{parent:!0}).node;if(!n)throw new l.g(44);e=ye(e);var r=me(n,e),i=rn(n,e,!1);if(i)throw new l.g(i);if(!n.h.unlink)throw new l.g(63);if(r.A)throw new l.g(10);n.h.unlink(n,e),tn(r)},readlink(e){if(e=J(e).node,!e)throw new l.g(44);if(!e.h.readlink)throw new l.g(28);return ve(ke(e.parent),e.h.readlink(e))},stat(e,n){if(e=J(e,{B:!n}).node,!e)throw new l.g(44);if(!e.h.C)throw new l.g(63);return e.h.C(e)},lstat(e){return l.stat(e,!0)},chmod(e,n,r){if(e=typeof e=="string"?J(e,{B:!r}).node:e,!e.h.v)throw new l.g(63);e.h.v(e,{mode:n&4095|e.mode&-4096,timestamp:Date.now()})},lchmod(e,n){l.chmod(e,n,!0)},fchmod(e,n){e=oe(e),l.chmod(e.node,n)},chown(e,n,r,i){if(e=typeof e=="string"?J(e,{B:!i}).node:e,!e.h.v)throw new l.g(63);e.h.v(e,{timestamp:Date.now()})},lchown(e,n,r){l.chown(e,n,r,!0)},fchown(e,n,r){e=oe(e),l.chown(e.node,n,r)},truncate(e,n){if(0>n)throw new l.g(28);if(e=typeof e=="string"?J(e,{B:!0}).node:e,!e.h.v)throw new l.g(63);if(te(e.mode))throw new l.g(31);if(!l.isFile(e.mode))throw new l.g(28);var r=xe(e,"w");if(r)throw new l.g(r);e.h.v(e,{size:n,timestamp:Date.now()})},kb(e,n){if(e=oe(e),(e.flags&2097155)===0)throw new l.g(28);l.truncate(e.node,n)},yb(e,n,r){e=J(e,{B:!0}).node,e.h.v(e,{timestamp:Math.max(n,r)})},open(e,n,r){if(e==="")throw new l.g(44);if(typeof n=="string"){var i={r:0,"r+":2,w:577,"w+":578,a:1089,"a+":1090}[n];if(typeof i>"u")throw Error(`Unknown file open mode: ${n}`);n=i}if(r=n&64?(typeof r>"u"?438:r)&4095|32768:0,typeof e=="object")var u=e;else{e=_e(e);try{u=J(e,{B:!(n&131072)}).node}catch{}}if(i=!1,n&64)if(u){if(n&128)throw new l.g(20)}else u=l.J(e,r,0),i=!0;if(!u)throw new l.g(44);if((u.mode&61440)===8192&&(n&=-513),n&65536&&!te(u.mode))throw new l.g(54);if(!i&&(r=u?(u.mode&61440)===40960?32:te(u.mode)&&(mt(n)!=="r"||n&512)?31:xe(u,mt(n)):44))throw new l.g(r);return n&512&&!i&&l.truncate(u,0),n&=-131713,u=In({node:u,path:ke(u),flags:n,seekable:!0,position:0,l:u.l,Xa:[],error:!1}),u.l.open&&u.l.open(u),!a.logReadFiles||n&1||(l.ja||(l.ja={}),e in l.ja||(l.ja[e]=1)),u},close(e){if(e.fd===null)throw new l.g(8);e.ea&&(e.ea=null);try{e.l.close&&e.l.close(e)}catch(n){throw n}finally{l.streams[e.fd]=null}e.fd=null},D(e,n,r){if(e.fd===null)throw new l.g(8);if(!e.seekable||!e.l.D)throw new l.g(70);if(r!=0&&r!=1&&r!=2)throw new l.g(28);return e.position=e.l.D(e,n,r),e.Xa=[],e.position},read(e,n,r,i,u){if(T(0<=r),0>i||0>u)throw new l.g(28);if(e.fd===null)throw new l.g(8);if((e.flags&2097155)===1)throw new l.g(8);if(te(e.node.mode))throw new l.g(31);if(!e.l.read)throw new l.g(28);var f=typeof u<"u";if(!f)u=e.position;else if(!e.seekable)throw new l.g(70);return n=e.l.read(e,n,r,i,u),f||(e.position+=n),n},write(e,n,r,i,u,f){if(T(0<=r),0>i||0>u)throw new l.g(28);if(e.fd===null)throw new l.g(8);if((e.flags&2097155)===0)throw new l.g(8);if(te(e.node.mode))throw new l.g(31);if(!e.l.write)throw new l.g(28);e.seekable&&e.flags&1024&&l.D(e,0,2);var b=typeof u<"u";if(!b)u=e.position;else if(!e.seekable)throw new l.g(70);return n=e.l.write(e,n,r,i,u,f),b||(e.position+=n),n},T(e,n,r){if(e.fd===null)throw new l.g(8);if(0>n||0>=r)throw new l.g(28);if((e.flags&2097155)===0)throw new l.g(8);if(!l.isFile(e.node.mode)&&!te(e.node.mode))throw new l.g(43);if(!e.l.T)throw new l.g(138);e.l.T(e,n,r)},S(e,n,r,i,u){if((i&2)!==0&&(u&2)===0&&(e.flags&2097155)!==2)throw new l.g(2);if((e.flags&2097155)===1)throw new l.g(2);if(!e.l.S)throw new l.g(43);return e.l.S(e,n,r,i,u)},V(e,n,r,i,u){return T(0<=r),e.l.V?e.l.V(e,n,r,i,u):0},qb:()=>0,fa(e,n,r){if(!e.l.fa)throw new l.g(59);return e.l.fa(e,n,r)},readFile(e,n={}){if(n.flags=n.flags||0,n.encoding=n.encoding||"binary",n.encoding!=="utf8"&&n.encoding!=="binary")throw Error(`Invalid encoding type "${n.encoding}"`);var r,i=l.open(e,n.flags);e=l.stat(e).size;var u=new Uint8Array(e);return l.read(i,u,0,e,0),n.encoding==="utf8"?r=Pe(u,0):n.encoding==="binary"&&(r=u),l.close(i),r},writeFile(e,n,r={}){if(r.flags=r.flags||577,e=l.open(e,r.flags,r.mode),typeof n=="string"){var i=new Uint8Array(Ne(n)+1);n=Ln(n,i,0,i.length),l.write(e,i,0,n,void 0,r.Ca)}else if(ArrayBuffer.isView(n))l.write(e,n,0,n.byteLength,void 0,r.Ca);else throw Error("Unsupported data type");l.close(e)},cwd:()=>l.oa,chdir(e){if(e=J(e,{B:!0}),e.node===null)throw new l.g(44);if(!te(e.node.mode))throw new l.g(54);var n=xe(e.node,"x");if(n)throw new l.g(n);l.oa=e.path},R(e,n,r){T(!l.R.Y,"FS.init was previously called. If you want to initialize later with custom parameters, remove any earlier calls (note that one is automatically added to the generated code)"),l.R.Y=!0,bt(),a.stdin=e||a.stdin,a.stdout=n||a.stdout,a.stderr=r||a.stderr,a.stdin?l.L("/dev","stdin",a.stdin):l.symlink("/dev/tty","/dev/stdin"),a.stdout?l.L("/dev","stdout",null,a.stdout):l.symlink("/dev/tty","/dev/stdout"),a.stderr?l.L("/dev","stderr",null,a.stderr):l.symlink("/dev/tty1","/dev/stderr"),e=l.open("/dev/stdin",0),n=l.open("/dev/stdout",1),r=l.open("/dev/stderr",1),T(e.fd===0,`invalid handle for stdin (${e.fd})`),T(n.fd===1,`invalid handle for stdout (${n.fd})`),T(r.fd===2,`invalid handle for stderr (${r.fd})`)},sb(){l.R.Y=!1,Mt(0);for(var e=0;e<l.streams.length;e++){var n=l.streams[e];n&&l.close(n)}},jb(e,n){return e=wt(e,n),e.exists?e.object:null},hb(e,n){for(e=typeof e=="string"?e:ke(e),n=n.split("/").reverse();n.length;){var r=n.pop();if(r){var i=_e(e+"/"+r);try{l.mkdir(i)}catch{}e=i}}return i},L(e,n,r,i){e=lr(typeof e=="string"?e:ke(e),n),n=Mn(!!r,!!i),l.L.ha||(l.L.ha=64);var u=l.M(l.L.ha++,0);return Fn(u,{open(f){f.seekable=!1},close(){i&&i.buffer&&i.buffer.length&&i(10)},read(f,b,S,j){for(var M=0,U=0;U<j;U++){try{var I=r()}catch{throw new l.g(29)}if(I===void 0&&M===0)throw new l.g(6);if(I==null)break;M++,b[S+U]=I}return M&&(f.node.timestamp=Date.now()),M},write(f,b,S,j){for(var M=0;M<j;M++)try{i(b[S+M])}catch{throw new l.g(29)}return j&&(f.node.timestamp=Date.now()),M}}),an(e,n,u)},fb(e,n,r,i,u){function f(){this.ga=!1,this.I=[]}function b(I,W,g,N,P){if(I=I.node.m,P>=I.length)return 0;if(N=Math.min(I.length-P,N),T(0<=N),I.slice)for(var B=0;B<N;B++)W[g+B]=I[P+B];else for(B=0;B<N;B++)W[g+B]=I.get(P+B);return N}if(f.prototype.get=function(I){if(!(I>this.length-1||0>I)){var W=I%this.chunkSize;return this.sa(I/this.chunkSize|0)[W]}},f.prototype.Ha=function(I){this.sa=I},f.prototype.ma=function(){var I=new XMLHttpRequest;if(I.open("HEAD",r,!1),I.send(null),!(200<=I.status&&300>I.status||I.status===304))throw Error("Couldn't load "+r+". Status: "+I.status);var W=Number(I.getResponseHeader("Content-length")),g,N=(g=I.getResponseHeader("Accept-Ranges"))&&g==="bytes";I=(g=I.getResponseHeader("Content-Encoding"))&&g==="gzip";var P=1048576;N||(P=W);var B=this;B.Ha(ne=>{var se=ne*P,le=(ne+1)*P-1;if(le=Math.min(le,W-1),typeof B.I[ne]>"u"){var zn=B.I;if(se>le)throw Error("invalid range ("+se+", "+le+") or no bytes requested!");if(le>W-1)throw Error("only "+W+" bytes available! programmer error!");var ie=new XMLHttpRequest;if(ie.open("GET",r,!1),W!==P&&ie.setRequestHeader("Range","bytes="+se+"-"+le),ie.responseType="arraybuffer",ie.overrideMimeType&&ie.overrideMimeType("text/plain; charset=x-user-defined"),ie.send(null),!(200<=ie.status&&300>ie.status||ie.status===304))throw Error("Couldn't load "+r+". Status: "+ie.status);se=ie.response!==void 0?new Uint8Array(ie.response||[]):nn(ie.responseText||"",!0),zn[ne]=se}if(typeof B.I[ne]>"u")throw Error("doXHR failed!");return B.I[ne]}),(I||!W)&&(P=W=1,P=W=this.sa(0).length,Ae("LazyFiles on gzip forces download of the whole file when length is accessed")),this.za=W,this.ya=P,this.ga=!0},typeof XMLHttpRequest<"u"){if(!$)throw"Cannot do synchronous binary XHRs outside webworkers in modern browsers. Use --embed-file or --preload-file in emcc";var S=new f;Object.defineProperties(S,{length:{get:function(){return this.ga||this.ma(),this.za}},chunkSize:{get:function(){return this.ga||this.ma(),this.ya}}});var j=void 0}else j=r,S=void 0;var M=wr(e,n,i,u);S?M.m=S:j&&(M.m=null,M.url=j),Object.defineProperties(M,{o:{get:function(){return this.m.length}}});var U={};return Object.keys(M.l).forEach(I=>{var W=M.l[I];U[I]=function(){return Rn(M),W.apply(null,arguments)}}),U.read=(I,W,g,N,P)=>(Rn(M),b(I,W,g,N,P)),U.S=(I,W,g)=>{Rn(M);var N=ht();if(!N)throw new l.g(48);return b(I,ee,N,W,g),{Ra:N,Aa:!0}},M.l=U,M},Ya(){X("FS.absolutePath has been removed; use PATH_FS.resolve instead")},eb(){X("FS.createFolder has been removed; use FS.mkdir instead")},gb(){X("FS.createLink has been removed; use FS.symlink instead")},mb(){X("FS.joinPath has been removed; use PATH.join instead")},pb(){X("FS.mmapAlloc has been replaced by the top level function mmapAlloc")},vb(){X("FS.standardizePath has been removed; use PATH.normalize instead")}},he=e=>(T(typeof e=="number",`UTF8ToString expects a number (got ${typeof e})`),e?Pe(Je,e):"");function Ye(e,n){if(n.charAt(0)==="/")return n;if(e=e===-100?l.cwd():oe(e).path,n.length==0)throw new l.g(44);return _e(e+"/"+n)}var De=void 0;function ge(){T(De!=null);var e=A[+De>>2];return De+=4,e}var on=(e,n,r)=>(T(typeof r=="number","stringToUTF8(str, outPtr, maxBytesToWrite) is missing the third parameter that specifies the length of the output buffer!"),Ln(e,Je,n,r)),Ue=e=>e%4===0&&(e%100!==0||e%400===0),yt=[0,31,60,91,121,152,182,213,244,274,305,335],vt=[0,31,59,90,120,151,181,212,243,273,304,334],Cn=e=>{var n=Ne(e)+1,r=vr(n);return r&&on(e,r,n),r},sn={},kt=()=>{if(!Pn){var e={USER:"web_user",LOGNAME:"web_user",PATH:"/",PWD:"/",HOME:"/home/web_user",LANG:(typeof navigator=="object"&&navigator.languages&&navigator.languages[0]||"C").replace("-","_")+".UTF-8",_:O||"./this.program"},n;for(n in sn)sn[n]===void 0?delete e[n]:e[n]=sn[n];var r=[];for(n in e)r.push(`${n}=${e[n]}`);Pn=r}return Pn},Pn,xt=[31,29,31,30,31,30,31,31,30,31,30,31],Et=[31,28,31,30,31,30,31,31,30,31,30,31],Tt=(e,n)=>{T(0<=e.length,"writeArrayToMemory array must have a length (should be an array or typed array)"),ee.set(e,n)},Ee=[],ae,Nn=e=>{var n=Ee[e];return n||(e>=Ee.length&&(Ee.length=e+1),Ee[e]=n=ae.get(e)),T(ae.get(e)==n,"JavaScript-side Wasm function table mirror is out of date!"),n},yr=e=>{var n=a["_"+e];return T(n,"Cannot call unknown function "+e+", make sure it is exported"),n},Te,Dn=[];function Lt(e,n,r,i){e||(e=this),this.parent=e,this.s=e.s,this.A=null,this.id=l.Na++,this.name=n,this.mode=r,this.h={},this.l={},this.rdev=i}Object.defineProperties(Lt.prototype,{read:{get:function(){return(this.mode&365)===365},set:function(e){e?this.mode|=365:this.mode&=-366}},write:{get:function(){return(this.mode&146)===146},set:function(e){e?this.mode|=146:this.mode&=-147}},Ma:{get:function(){return te(this.mode)}},La:{get:function(){return(this.mode&61440)===8192}}}),l.wa=Lt,l.ib=(e,n,r,i,u,f,b,S,j,M)=>{function U(g){function N(P){if(M&&M(),!S){var B=e,ne=n;if(B&&(B=typeof B=="string"?B:ke(B),ne=n?_e(B+"/"+n):B),B=Mn(i,u),ne=l.create(ne,B),P){if(typeof P=="string"){for(var se=Array(P.length),le=0,zn=P.length;le<zn;++le)se[le]=P.charCodeAt(le);P=se}l.chmod(ne,B|146),se=l.open(ne,577),l.write(se,P,0,P.length,0,j),l.close(se),l.chmod(ne,B)}}f&&f(),Qe(W)}_r(g,I,N,()=>{b&&b(),Qe(W)})||N(g)}var I=n?ve(_e(e+"/"+n)):e,W=Zn(`cp ${I}`);xn(W),typeof r=="string"?fr(r,g=>U(g),b):U(r)},bt(),l.F=Array(4096),l.s(z,{},"/"),l.mkdir("/tmp"),l.mkdir("/home"),l.mkdir("/home/web_user"),(function(){l.mkdir("/dev"),Fn(l.M(1,3),{read:()=>0,write:(i,u,f,b)=>b}),an("/dev/null",l.M(1,3)),dt(l.M(5,0),dr),dt(l.M(6,0),hr),an("/dev/tty",l.M(5,0)),an("/dev/tty1",l.M(6,0));var e=new Uint8Array(1024),n=0,r=()=>(n===0&&(n=lt(e).byteLength),e[--n]);l.L("/dev","random",r),l.L("/dev","urandom",r),l.mkdir("/dev/shm"),l.mkdir("/dev/shm/tmp")})(),(function(){l.mkdir("/proc");var e=l.mkdir("/proc/self");l.mkdir("/proc/self/fd"),l.s({s(){var n=l.createNode(e,"fd",16895,73);return n.h={lookup(r,i){var u=oe(+i);return r={parent:null,s:{ua:"fake"},h:{readlink:()=>u.path}},r.parent=r}},n}},{},"/proc/self/fd")})(),l.Fa={MEMFS:z};var St={__syscall_dup3:function(e,n,r){try{var i=oe(e);if(T(!r),i.fd===n)return-28;var u=l.qa(n);return u&&l.close(u),In(i,n).fd}catch(f){if(typeof l>"u"||f.name!=="ErrnoError")throw f;return-f.u}},__syscall_fcntl64:function(e,n,r){De=r;try{var i=oe(e);switch(n){case 0:var u=ge();if(0>u)return-28;for(;l.streams[u];)u++;return In(i,u).fd;case 1:case 2:return 0;case 3:return i.flags;case 4:return u=ge(),i.flags|=u,0;case 5:return u=ge(),Ie[u+0>>1]=2,0;case 6:case 7:return 0;case 16:case 8:return-28;case 9:return A[Un()>>2]=28,-1;default:return-28}}catch(f){if(typeof l>"u"||f.name!=="ErrnoError")throw f;return-f.u}},__syscall_ioctl:function(e,n,r){De=r;try{var i=oe(e);switch(n){case 21509:return i.tty?0:-59;case 21505:if(!i.tty)return-59;if(i.tty.K.Ia){e=[3,28,127,21,4,0,1,0,17,19,26,0,18,15,23,22,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0];var u=ge();A[u>>2]=25856,A[u+4>>2]=5,A[u+8>>2]=191,A[u+12>>2]=35387;for(var f=0;32>f;f++)ee[u+f+17>>0]=e[f]||0}return 0;case 21510:case 21511:case 21512:return i.tty?0:-59;case 21506:case 21507:case 21508:if(!i.tty)return-59;if(i.tty.K.Ja)for(u=ge(),e=[],f=0;32>f;f++)e.push(ee[u+f+17>>0]);return 0;case 21519:return i.tty?(u=ge(),A[u>>2]=0):-59;case 21520:return i.tty?-28:-59;case 21531:return u=ge(),l.fa(i,n,u);case 21523:return i.tty?(i.tty.K.Ka&&(f=[24,80],u=ge(),Ie[u>>1]=f[0],Ie[u+2>>1]=f[1]),0):-59;case 21524:return i.tty?0:-59;case 21515:return i.tty?0:-59;default:return-28}}catch(b){if(typeof l>"u"||b.name!=="ErrnoError")throw b;return-b.u}},__syscall_openat:function(e,n,r,i){De=i;try{n=he(n),n=Ye(e,n);var u=i?ge():0;return l.open(n,r,u).fd}catch(f){if(typeof l>"u"||f.name!=="ErrnoError")throw f;return-f.u}},__syscall_readlinkat:function(e,n,r,i){try{if(n=he(n),n=Ye(e,n),0>=i)return-28;var u=l.readlink(n),f=Math.min(i,Ne(u)),b=ee[r+f];return on(u,r,i+1),ee[r+f]=b,f}catch(S){if(typeof l>"u"||S.name!=="ErrnoError")throw S;return-S.u}},__syscall_renameat:function(e,n,r,i){try{return n=he(n),i=he(i),n=Ye(e,n),i=Ye(r,i),l.rename(n,i),0}catch(u){if(typeof l>"u"||u.name!=="ErrnoError")throw u;return-u.u}},__syscall_rmdir:function(e){try{return e=he(e),l.rmdir(e),0}catch(n){if(typeof l>"u"||n.name!=="ErrnoError")throw n;return-n.u}},__syscall_unlinkat:function(e,n,r){try{return n=he(n),n=Ye(e,n),r===0?l.unlink(n):r===512?l.rmdir(n):X("Invalid flags passed to unlinkat"),0}catch(i){if(typeof l>"u"||i.name!=="ErrnoError")throw i;return-i.u}},_emscripten_get_now_is_monotonic:()=>1,_emscripten_throw_longjmp:()=>{throw 1/0},_gmtime_js:function(e,n){e=-9007199254740992>e||9007199254740992<e?NaN:Number(e),e=new Date(1e3*e),A[n>>2]=e.getUTCSeconds(),A[n+4>>2]=e.getUTCMinutes(),A[n+8>>2]=e.getUTCHours(),A[n+12>>2]=e.getUTCDate(),A[n+16>>2]=e.getUTCMonth(),A[n+20>>2]=e.getUTCFullYear()-1900,A[n+24>>2]=e.getUTCDay(),A[n+28>>2]=(e.getTime()-Date.UTC(e.getUTCFullYear(),0,1,0,0,0,0))/864e5|0},_localtime_js:function(e,n){e=-9007199254740992>e||9007199254740992<e?NaN:Number(e),e=new Date(1e3*e),A[n>>2]=e.getSeconds(),A[n+4>>2]=e.getMinutes(),A[n+8>>2]=e.getHours(),A[n+12>>2]=e.getDate(),A[n+16>>2]=e.getMonth(),A[n+20>>2]=e.getFullYear()-1900,A[n+24>>2]=e.getDay(),A[n+28>>2]=(Ue(e.getFullYear())?yt:vt)[e.getMonth()]+e.getDate()-1|0,A[n+36>>2]=-(60*e.getTimezoneOffset());var r=new Date(e.getFullYear(),6,1).getTimezoneOffset(),i=new Date(e.getFullYear(),0,1).getTimezoneOffset();A[n+32>>2]=(r!=i&&e.getTimezoneOffset()==Math.min(i,r))|0},_mktime_js:function(e){var n=new Date(A[e+20>>2]+1900,A[e+16>>2],A[e+12>>2],A[e+8>>2],A[e+4>>2],A[e>>2],0),r=A[e+32>>2],i=n.getTimezoneOffset(),u=new Date(n.getFullYear(),6,1).getTimezoneOffset(),f=new Date(n.getFullYear(),0,1).getTimezoneOffset(),b=Math.min(f,u);return 0>r?A[e+32>>2]=+(u!=f&&b==i):0<r!=(b==i)&&(u=Math.max(f,u),n.setTime(n.getTime()+6e4*((0<r?b:u)-i))),A[e+24>>2]=n.getDay(),A[e+28>>2]=(Ue(n.getFullYear())?yt:vt)[n.getMonth()]+n.getDate()-1|0,A[e>>2]=n.getSeconds(),A[e+4>>2]=n.getMinutes(),A[e+8>>2]=n.getHours(),A[e+12>>2]=n.getDate(),A[e+16>>2]=n.getMonth(),A[e+20>>2]=n.getYear(),e=n.getTime(),isNaN(e)?(A[Un()>>2]=61,e=-1):e/=1e3,BigInt(e)},_tzset_js:(e,n,r)=>{function i(j){return(j=j.toTimeString().match(/\(([A-Za-z ]+)\)$/))?j[1]:"GMT"}var u=new Date().getFullYear(),f=new Date(u,0,1),b=new Date(u,6,1);u=f.getTimezoneOffset();var S=b.getTimezoneOffset();Y[e>>2]=60*Math.max(u,S),A[n>>2]=+(u!=S),e=i(f),n=i(b),e=Cn(e),n=Cn(n),S<u?(Y[r>>2]=e,Y[r+4>>2]=n):(Y[r>>2]=n,Y[r+4>>2]=e)},abort:()=>{X("native code called abort()")},emscripten_date_now:()=>Date.now(),emscripten_get_now:()=>performance.now(),emscripten_resize_heap:e=>{var n=Je.length;if(e>>>=0,T(e>n),2147483648<e)return K(`Cannot enlarge memory, requested ${e} bytes, but the limit is ${2147483648} bytes!`),!1;for(var r=1;4>=r;r*=2){var i=n*(1+.2/r);i=Math.min(i,e+100663296);var u=Math;i=Math.max(e,i),u=u.min.call(u,2147483648,i+(65536-i%65536)%65536);e:{i=u;var f=Ve.buffer,b=(i-f.byteLength+65535)/65536;try{Ve.grow(b),qn();var S=1;break e}catch(j){K(`growMemory: Attempted to grow heap from ${f.byteLength} bytes to ${i} bytes, but got error: ${j}`)}S=void 0}if(S)return!0}return K(`Failed to grow the heap from ${n} bytes to ${u} bytes, not enough memory!`),!1},environ_get:(e,n)=>{var r=0;return kt().forEach((i,u)=>{var f=n+r;for(u=Y[e+4*u>>2]=f,f=0;f<i.length;++f)T(i.charCodeAt(f)===(i.charCodeAt(f)&255)),ee[u++>>0]=i.charCodeAt(f);ee[u>>0]=0,r+=i.length+1}),0},environ_sizes_get:(e,n)=>{var r=kt();Y[e>>2]=r.length;var i=0;return r.forEach(u=>i+=u.length+1),Y[n>>2]=i,0},exit:e=>{Er(),$e=!0,D(e,new ot(e))},fd_close:function(e){try{var n=oe(e);return l.close(n),0}catch(r){if(typeof l>"u"||r.name!=="ErrnoError")throw r;return r.u}},fd_read:function(e,n,r,i){try{e:{var u=oe(e);e=n;for(var f,b=n=0;b<r;b++){var S=Y[e>>2],j=Y[e+4>>2];e+=8;var M=l.read(u,ee,S,j,f);if(0>M){var U=-1;break e}if(n+=M,M<j)break;typeof f<"u"&&(f+=M)}U=n}return Y[i>>2]=U,0}catch(I){if(typeof l>"u"||I.name!=="ErrnoError")throw I;return I.u}},fd_seek:function(e,n,r,i){n=-9007199254740992>n||9007199254740992<n?NaN:Number(n);try{if(isNaN(n))return 61;var u=oe(e);return l.D(u,n,r),Ze[i>>3]=BigInt(u.position),u.ea&&n===0&&r===0&&(u.ea=null),0}catch(f){if(typeof l>"u"||f.name!=="ErrnoError")throw f;return f.u}},fd_write:function(e,n,r,i){try{e:{var u=oe(e);e=n;for(var f,b=n=0;b<r;b++){var S=Y[e>>2],j=Y[e+4>>2];e+=8;var M=l.write(u,ee,S,j,f);if(0>M){var U=-1;break e}n+=M,typeof f<"u"&&(f+=M)}U=n}return Y[i>>2]=U,0}catch(I){if(typeof l>"u"||I.name!=="ErrnoError")throw I;return I.u}},invoke_vii:xr,strftime:(e,n,r,i)=>{function u(g,N,P){for(g=typeof g=="number"?g.toString():g||"";g.length<N;)g=P[0]+g;return g}function f(g,N){return u(g,N,"0")}function b(g,N){function P(ne){return 0>ne?-1:0<ne?1:0}var B;return(B=P(g.getFullYear()-N.getFullYear()))===0&&(B=P(g.getMonth()-N.getMonth()))===0&&(B=P(g.getDate()-N.getDate())),B}function S(g){switch(g.getDay()){case 0:return new Date(g.getFullYear()-1,11,29);case 1:return g;case 2:return new Date(g.getFullYear(),0,3);case 3:return new Date(g.getFullYear(),0,2);case 4:return new Date(g.getFullYear(),0,1);case 5:return new Date(g.getFullYear()-1,11,31);case 6:return new Date(g.getFullYear()-1,11,30)}}function j(g){var N=g.O;for(g=new Date(new Date(g.P+1900,0,1).getTime());0<N;){var P=g.getMonth(),B=(Ue(g.getFullYear())?xt:Et)[P];if(N>B-g.getDate())N-=B-g.getDate()+1,g.setDate(1),11>P?g.setMonth(P+1):(g.setMonth(0),g.setFullYear(g.getFullYear()+1));else{g.setDate(g.getDate()+N);break}}return P=new Date(g.getFullYear()+1,0,4),N=S(new Date(g.getFullYear(),0,4)),P=S(P),0>=b(N,g)?0>=b(P,g)?g.getFullYear()+1:g.getFullYear():g.getFullYear()-1}var M=Y[i+40>>2];i={Va:A[i>>2],Ua:A[i+4>>2],$:A[i+8>>2],la:A[i+12>>2],aa:A[i+16>>2],P:A[i+20>>2],H:A[i+24>>2],O:A[i+28>>2],wb:A[i+32>>2],Ta:A[i+36>>2],Wa:M?he(M):""},r=he(r),M={"%c":"%a %b %d %H:%M:%S %Y","%D":"%m/%d/%y","%F":"%Y-%m-%d","%h":"%b","%r":"%I:%M:%S %p","%R":"%H:%M","%T":"%H:%M:%S","%x":"%m/%d/%y","%X":"%H:%M:%S","%Ec":"%c","%EC":"%C","%Ex":"%m/%d/%y","%EX":"%H:%M:%S","%Ey":"%y","%EY":"%Y","%Od":"%d","%Oe":"%e","%OH":"%H","%OI":"%I","%Om":"%m","%OM":"%M","%OS":"%S","%Ou":"%u","%OU":"%U","%OV":"%V","%Ow":"%w","%OW":"%W","%Oy":"%y"};for(var U in M)r=r.replace(new RegExp(U,"g"),M[U]);var I="Sunday Monday Tuesday Wednesday Thursday Friday Saturday".split(" "),W="January February March April May June July August September October November December".split(" ");M={"%a":g=>I[g.H].substring(0,3),"%A":g=>I[g.H],"%b":g=>W[g.aa].substring(0,3),"%B":g=>W[g.aa],"%C":g=>f((g.P+1900)/100|0,2),"%d":g=>f(g.la,2),"%e":g=>u(g.la,2," "),"%g":g=>j(g).toString().substring(2),"%G":g=>j(g),"%H":g=>f(g.$,2),"%I":g=>(g=g.$,g==0?g=12:12<g&&(g-=12),f(g,2)),"%j":g=>{for(var N=0,P=0;P<=g.aa-1;N+=(Ue(g.P+1900)?xt:Et)[P++]);return f(g.la+N,3)},"%m":g=>f(g.aa+1,2),"%M":g=>f(g.Ua,2),"%n":()=>`
`,"%p":g=>0<=g.$&&12>g.$?"AM":"PM","%S":g=>f(g.Va,2),"%t":()=>"	","%u":g=>g.H||7,"%U":g=>f(Math.floor((g.O+7-g.H)/7),2),"%V":g=>{var N=Math.floor((g.O+7-(g.H+6)%7)/7);if(2>=(g.H+371-g.O-2)%7&&N++,N)N==53&&(P=(g.H+371-g.O)%7,P==4||P==3&&Ue(g.P)||(N=1));else{N=52;var P=(g.H+7-g.O-1)%7;(P==4||P==5&&Ue(g.P%400-1))&&N++}return f(N,2)},"%w":g=>g.H,"%W":g=>f(Math.floor((g.O+7-(g.H+6)%7)/7),2),"%y":g=>(g.P+1900).toString().substring(2),"%Y":g=>g.P+1900,"%z":g=>{g=g.Ta;var N=0<=g;return g=Math.abs(g)/60,(N?"+":"-")+("0000"+(g/60*100+g%60)).slice(-4)},"%Z":g=>g.Wa,"%%":()=>"%"},r=r.replace(/%%/g,"\0\0");for(U in M)r.includes(U)&&(r=r.replace(new RegExp(U,"g"),M[U](i)));return r=r.replace(/\0\0/g,"%"),U=nn(r,!1),U.length>n?0:(Tt(U,e),U.length-1)},system:e=>{if(V){if(!e)return 1;if(e=he(e),!e.length)return 0;e=Oe("child_process").ub(e,[],{tb:!0,stdio:"inherit"});var n=(r,i)=>r<<8|i;return e.status===null?n(0,(r=>{switch(r){case"SIGHUP":return 1;case"SIGQUIT":return 3;case"SIGFPE":return 8;case"SIGKILL":return 9;case"SIGALRM":return 14;case"SIGTERM":return 15}return 2})(e.signal)):e.status<<8|0}return e?(A[Un()>>2]=52,-1):0}},Le=(function(){var e={env:St,wasi_snapshot_preview1:St};xn("wasm-instantiate");var n=a;return sr(e,function(r){T(a===n,"the Module object should not be replaced during async compilation - perhaps the order of HTML elements is wrong?"),n=null,Le=r.instance.exports,Ve=Le.memory,T(Ve,"memory not found in wasm exports"),qn(),ae=Le.__indirect_function_table,T(ae,"table not found in wasm exports"),vn.unshift(Le.__wasm_call_ctors),Qe("wasm-instantiate")}).catch(d),{}})();a._lua_checkstack=p("lua_checkstack"),a._lua_xmove=p("lua_xmove"),a._lua_atpanic=p("lua_atpanic"),a._lua_version=p("lua_version"),a._lua_absindex=p("lua_absindex"),a._lua_gettop=p("lua_gettop"),a._lua_settop=p("lua_settop"),a._lua_closeslot=p("lua_closeslot"),a._lua_rotate=p("lua_rotate"),a._lua_copy=p("lua_copy"),a._lua_pushvalue=p("lua_pushvalue"),a._lua_type=p("lua_type"),a._lua_typename=p("lua_typename"),a._lua_iscfunction=p("lua_iscfunction"),a._lua_isinteger=p("lua_isinteger"),a._lua_isnumber=p("lua_isnumber"),a._lua_isstring=p("lua_isstring"),a._lua_isuserdata=p("lua_isuserdata"),a._lua_rawequal=p("lua_rawequal"),a._lua_arith=p("lua_arith"),a._lua_compare=p("lua_compare"),a._lua_stringtonumber=p("lua_stringtonumber"),a._lua_tonumberx=p("lua_tonumberx"),a._lua_tointegerx=p("lua_tointegerx"),a._lua_toboolean=p("lua_toboolean"),a._lua_tolstring=p("lua_tolstring"),a._lua_rawlen=p("lua_rawlen"),a._lua_tocfunction=p("lua_tocfunction"),a._lua_touserdata=p("lua_touserdata"),a._lua_tothread=p("lua_tothread"),a._lua_topointer=p("lua_topointer"),a._lua_pushnil=p("lua_pushnil"),a._lua_pushnumber=p("lua_pushnumber"),a._lua_pushinteger=p("lua_pushinteger"),a._lua_pushlstring=p("lua_pushlstring"),a._lua_pushstring=p("lua_pushstring"),a._lua_pushcclosure=p("lua_pushcclosure"),a._lua_pushboolean=p("lua_pushboolean"),a._lua_pushlightuserdata=p("lua_pushlightuserdata"),a._lua_pushthread=p("lua_pushthread"),a._lua_getglobal=p("lua_getglobal"),a._lua_gettable=p("lua_gettable"),a._lua_getfield=p("lua_getfield"),a._lua_geti=p("lua_geti"),a._lua_rawget=p("lua_rawget"),a._lua_rawgeti=p("lua_rawgeti"),a._lua_rawgetp=p("lua_rawgetp"),a._lua_createtable=p("lua_createtable"),a._lua_getmetatable=p("lua_getmetatable"),a._lua_getiuservalue=p("lua_getiuservalue"),a._lua_setglobal=p("lua_setglobal"),a._lua_settable=p("lua_settable"),a._lua_setfield=p("lua_setfield"),a._lua_seti=p("lua_seti"),a._lua_rawset=p("lua_rawset"),a._lua_rawsetp=p("lua_rawsetp"),a._lua_rawseti=p("lua_rawseti"),a._lua_setmetatable=p("lua_setmetatable"),a._lua_setiuservalue=p("lua_setiuservalue"),a._lua_callk=p("lua_callk"),a._lua_pcallk=p("lua_pcallk"),a._lua_load=p("lua_load"),a._lua_dump=p("lua_dump"),a._lua_status=p("lua_status"),a._lua_error=p("lua_error"),a._lua_next=p("lua_next"),a._lua_toclose=p("lua_toclose"),a._lua_concat=p("lua_concat"),a._lua_len=p("lua_len"),a._lua_getallocf=p("lua_getallocf"),a._lua_setallocf=p("lua_setallocf"),a._lua_setwarnf=p("lua_setwarnf"),a._lua_warning=p("lua_warning"),a._lua_newuserdatauv=p("lua_newuserdatauv"),a._lua_getupvalue=p("lua_getupvalue"),a._lua_setupvalue=p("lua_setupvalue"),a._lua_upvalueid=p("lua_upvalueid"),a._lua_upvaluejoin=p("lua_upvaluejoin"),a._luaL_traceback=p("luaL_traceback"),a._lua_getstack=p("lua_getstack"),a._lua_getinfo=p("lua_getinfo"),a._luaL_buffinit=p("luaL_buffinit"),a._luaL_addstring=p("luaL_addstring"),a._luaL_prepbuffsize=p("luaL_prepbuffsize"),a._luaL_addvalue=p("luaL_addvalue"),a._luaL_pushresult=p("luaL_pushresult"),a._luaL_argerror=p("luaL_argerror"),a._luaL_typeerror=p("luaL_typeerror"),a._luaL_getmetafield=p("luaL_getmetafield"),a._luaL_where=p("luaL_where"),a._luaL_fileresult=p("luaL_fileresult");var Un=p("__errno_location");a._luaL_execresult=p("luaL_execresult"),a._luaL_newmetatable=p("luaL_newmetatable"),a._luaL_setmetatable=p("luaL_setmetatable"),a._luaL_testudata=p("luaL_testudata"),a._luaL_checkudata=p("luaL_checkudata"),a._luaL_optlstring=p("luaL_optlstring"),a._luaL_checklstring=p("luaL_checklstring"),a._luaL_checkstack=p("luaL_checkstack"),a._luaL_checktype=p("luaL_checktype"),a._luaL_checkany=p("luaL_checkany"),a._luaL_checknumber=p("luaL_checknumber"),a._luaL_optnumber=p("luaL_optnumber"),a._luaL_checkinteger=p("luaL_checkinteger"),a._luaL_optinteger=p("luaL_optinteger"),a._luaL_setfuncs=p("luaL_setfuncs"),a._luaL_addlstring=p("luaL_addlstring"),a._luaL_pushresultsize=p("luaL_pushresultsize"),a._luaL_buffinitsize=p("luaL_buffinitsize"),a._luaL_ref=p("luaL_ref"),a._luaL_unref=p("luaL_unref"),a._luaL_loadfilex=p("luaL_loadfilex"),a._luaL_loadbufferx=p("luaL_loadbufferx"),a._luaL_loadstring=p("luaL_loadstring"),a._luaL_callmeta=p("luaL_callmeta"),a._luaL_len=p("luaL_len"),a._luaL_tolstring=p("luaL_tolstring"),a._luaL_getsubtable=p("luaL_getsubtable"),a._luaL_requiref=p("luaL_requiref"),a._luaL_addgsub=p("luaL_addgsub"),a._luaL_gsub=p("luaL_gsub"),a._luaL_newstate=p("luaL_newstate"),a._lua_newstate=p("lua_newstate"),a._free=p("free"),a._realloc=p("realloc");var Mt=a._fflush=p("fflush");a._luaL_checkversion_=p("luaL_checkversion_"),a._luaopen_base=p("luaopen_base"),a._luaopen_coroutine=p("luaopen_coroutine"),a._lua_newthread=p("lua_newthread"),a._lua_yieldk=p("lua_yieldk"),a._lua_isyieldable=p("lua_isyieldable"),a._lua_resetthread=p("lua_resetthread"),a._lua_resume=p("lua_resume"),a._luaopen_debug=p("luaopen_debug"),a._lua_gethookmask=p("lua_gethookmask"),a._lua_gethook=p("lua_gethook"),a._lua_gethookcount=p("lua_gethookcount"),a._lua_getlocal=p("lua_getlocal"),a._lua_sethook=p("lua_sethook"),a._lua_setlocal=p("lua_setlocal"),a._lua_setcstacklimit=p("lua_setcstacklimit");var vr=a._malloc=p("malloc");a._luaL_openlibs=p("luaL_openlibs"),a._luaopen_package=p("luaopen_package"),a._luaopen_table=p("luaopen_table"),a._luaopen_io=p("luaopen_io"),a._luaopen_os=p("luaopen_os"),a._luaopen_string=p("luaopen_string"),a._luaopen_math=p("luaopen_math"),a._luaopen_utf8=p("luaopen_utf8"),a._lua_close=p("lua_close");var kr=p("setThrew"),Ft=()=>(Ft=Le.emscripten_stack_init)(),jn=()=>(jn=Le.emscripten_stack_get_end)(),Ot=p("stackSave"),At=p("stackRestore"),It=p("stackAlloc");function xr(e,n,r){var i=Ot();try{Nn(e)(n,r)}catch(u){if(At(i),u!==u+0)throw u;kr(1,0)}}a.ENV=sn,a.ccall=(e,n,r,i)=>{var u={string:M=>{var U=0;if(M!=null&&M!==0){U=Ne(M)+1;var I=It(U);on(M,I,U),U=I}return U},array:M=>{var U=It(M.length);return Tt(M,U),U}};e=yr(e);var f=[],b=0;if(T(n!=="array",'Return type should not be "array".'),i)for(var S=0;S<i.length;S++){var j=u[r[S]];j?(b===0&&(b=Ot()),f[S]=j(i[S])):f[S]=i[S]}return r=e.apply(null,f),r=(function(M){return b!==0&&At(b),n==="string"?he(M):n==="boolean"?!!M:M})(r)},a.addFunction=(e,n)=>{if(T(typeof e<"u"),!Te){Te=new WeakMap;var r=ae.length;if(Te)for(var i=0;i<0+r;i++){var u=Nn(i);u&&Te.set(u,i)}}if(r=Te.get(e)||0)return r;if(Dn.length)r=Dn.pop();else{try{ae.grow(1)}catch(S){throw S instanceof RangeError?"Unable to grow wasm table. Set ALLOW_TABLE_GROWTH.":S}r=ae.length-1}try{i=r,ae.set(i,e),Ee[i]=ae.get(i)}catch(S){if(!(S instanceof TypeError))throw S;if(T(typeof n<"u","Missing signature argument to addFunction: "+e),typeof WebAssembly.Function=="function"){i=WebAssembly.Function,u={i:"i32",j:"i64",f:"f32",d:"f64",e:"externref",p:"i32"};for(var f={parameters:[],results:n[0]=="v"?[]:[u[n[0]]]},b=1;b<n.length;++b)T(n[b]in u,"invalid signature char: "+n[b]),f.parameters.push(u[n[b]]);n=new i(f,e)}else{for(i=[1],u=n.slice(0,1),n=n.slice(1),f={i:127,p:127,j:126,f:125,d:124,e:111},i.push(96),b=n.length,T(16384>b),128>b?i.push(b):i.push(b%128|128,b>>7),b=0;b<n.length;++b)T(n[b]in f,"invalid signature char: "+n[b]),i.push(f[n[b]]);u=="v"?i.push(0):i.push(1,f[u]),n=[0,97,115,109,1,0,0,0,1],u=i.length,T(16384>u),128>u?n.push(u):n.push(u%128|128,u>>7),n.push.apply(n,i),n.push(2,7,1,1,101,1,102,0,0,7,5,1,1,102,0,0),n=new WebAssembly.Module(new Uint8Array(n)),n=new WebAssembly.Instance(n,{e:{f:e}}).exports.f}i=r,ae.set(i,n),Ee[i]=ae.get(i)}return Te.set(e,r),r},a.removeFunction=e=>{Te.delete(Nn(e)),ae.set(e,null),Ee[e]=ae.get(e),Dn.push(e)},a.setValue=function(e,n,r="i8"){switch(r.endsWith("*")&&(r="*"),r){case"i1":ee[e>>0]=n;break;case"i8":ee[e>>0]=n;break;case"i16":Ie[e>>1]=n;break;case"i32":A[e>>2]=n;break;case"i64":Ze[e>>3]=BigInt(n);break;case"float":gn[e>>2]=n;break;case"double":bn[e>>3]=n;break;case"*":Y[e>>2]=n;break;default:X(`invalid type for setValue: ${r}`)}},a.getValue=function(e,n="i8"){switch(n.endsWith("*")&&(n="*"),n){case"i1":return ee[e>>0];case"i8":return ee[e>>0];case"i16":return Ie[e>>1];case"i32":return A[e>>2];case"i64":return Ze[e>>3];case"float":return gn[e>>2];case"double":return bn[e>>3];case"*":return Y[e>>2];default:X(`invalid type for getValue: ${n}`)}},a.stringToUTF8=on,a.lengthBytesUTF8=Ne,a.stringToNewUTF8=Cn,a.FS=l,"writeI53ToI64 writeI53ToI64Clamped writeI53ToI64Signaling writeI53ToU64Clamped writeI53ToU64Signaling readI53FromI64 readI53FromU64 convertI32PairToI53 convertI32PairToI53Checked convertU32PairToI53 inetPton4 inetNtop4 inetPton6 inetNtop6 readSockaddr writeSockaddr getHostByName getCallstack emscriptenLog convertPCtoSourceLocation readEmAsmArgs jstoi_q jstoi_s listenOnce autoResumeAudioContext getDynCaller dynCall handleException runtimeKeepalivePush runtimeKeepalivePop callUserCallback maybeExit asmjsMangle handleAllocatorInit HandleAllocator getNativeTypeSize STACK_SIZE STACK_ALIGN POINTER_SIZE ASSERTIONS cwrap reallyNegative unSign strLen reSign formatString intArrayToString AsciiToString UTF16ToString stringToUTF16 lengthBytesUTF16 UTF32ToString stringToUTF32 lengthBytesUTF32 registerKeyEventCallback maybeCStringToJsString findEventTarget findCanvasEventTarget getBoundingClientRect fillMouseEventData registerMouseEventCallback registerWheelEventCallback registerUiEventCallback registerFocusEventCallback fillDeviceOrientationEventData registerDeviceOrientationEventCallback fillDeviceMotionEventData registerDeviceMotionEventCallback screenOrientation fillOrientationChangeEventData registerOrientationChangeEventCallback fillFullscreenChangeEventData registerFullscreenChangeEventCallback JSEvents_requestFullscreen JSEvents_resizeCanvasForFullscreen registerRestoreOldStyle hideEverythingExceptGivenElement restoreHiddenElements setLetterbox softFullscreenResizeWebGLRenderTarget doRequestFullscreen fillPointerlockChangeEventData registerPointerlockChangeEventCallback registerPointerlockErrorEventCallback requestPointerLock fillVisibilityChangeEventData registerVisibilityChangeEventCallback registerTouchEventCallback fillGamepadEventData registerGamepadEventCallback registerBeforeUnloadEventCallback fillBatteryEventData battery registerBatteryEventCallback setCanvasElementSize getCanvasElementSize jsStackTrace stackTrace checkWasiClock wasiRightsToMuslOFlags wasiOFlagsToMuslOFlags createDyncallWrapper safeSetTimeout setImmediateWrapped clearImmediateWrapped polyfillSetImmediate getPromise makePromise idsToPromises makePromiseCallback setMainLoop getSocketFromFD getSocketAddress FS_unlink FS_mkdirTree _setNetworkCallback".split(" ").forEach(function(e){typeof globalThis>"u"||Object.getOwnPropertyDescriptor(globalThis,e)||Object.defineProperty(globalThis,e,{configurable:!0,get(){var n=`\`${e}\` is a library symbol and not included by default; add it to your library.js __deps or to DEFAULT_LIBRARY_FUNCS_TO_INCLUDE on the command line`,r=e;r.startsWith("_")||(r="$"+e),n+=` (e.g. -sDEFAULT_LIBRARY_FUNCS_TO_INCLUDE='${r}')`,rt(e)&&(n+=". Alternatively, forcing filesystem support (-sFORCE_FILESYSTEM) can export this for you"),Ce(n)}}),it(e)}),"run addOnPreRun addOnInit addOnPreMain addOnExit addOnPostRun addRunDependency removeRunDependency FS_createFolder FS_createPath FS_createLazyFile FS_createLink FS_createDevice FS_readFile out err callMain abort wasmMemory wasmExports stackAlloc stackSave stackRestore getTempRet0 setTempRet0 writeStackCookie checkStackCookie MAX_INT53 MIN_INT53 bigintToI53Checked ptrToString zeroMemory exitJS getHeapMax growMemory MONTH_DAYS_REGULAR MONTH_DAYS_LEAP MONTH_DAYS_REGULAR_CUMULATIVE MONTH_DAYS_LEAP_CUMULATIVE isLeapYear ydayFromDate arraySum addDays ERRNO_CODES ERRNO_MESSAGES setErrNo DNS Protocols Sockets initRandomFill randomFill timers warnOnce UNWIND_CACHE readEmAsmArgsArray getExecutableName keepRuntimeAlive asyncLoad alignMemory mmapAlloc wasmTable noExitRuntime getCFunc uleb128Encode sigToWasmTypes generateFuncType convertJsFunctionToWasm freeTableIndexes functionsInTableMap getEmptyTableSlot updateTableMap getFunctionAddress PATH PATH_FS UTF8Decoder UTF8ArrayToString UTF8ToString stringToUTF8Array intArrayFromString stringToAscii UTF16Decoder stringToUTF8OnStack writeArrayToMemory JSEvents specialHTMLTargets currentFullscreenStrategy restoreOldWindowedStyle demangle demangleAll ExitStatus getEnvStrings doReadv doWritev promiseMap Browser wget SYSCALLS preloadPlugins FS_createPreloadedFile FS_modeStringToFlags FS_getMode FS_stdin_getChar_buffer FS_stdin_getChar FS_createDataFile MEMFS TTY PIPEFS SOCKFS".split(" ").forEach(it);var ln;He=function e(){ln||Rt(),ln||(He=e)};function Rt(){if(!(0<Be)){Ft();var e=jn();if(T((e&3)==0),e==0&&(e+=4),Y[e>>2]=34821223,Y[e+4>>2]=2310721022,Y[0]=1668509029,a.preRun)for(typeof a.preRun=="function"&&(a.preRun=[a.preRun]);a.preRun.length;)e=a.preRun.shift(),yn.unshift(e);for(;0<yn.length;)yn.shift()(a);if(!(0<Be)){if(!ln&&(ln=!0,a.calledRun=!0,!$e)){for(T(!kn),kn=!0,wn(),a.noFSInit||l.R.Y||l.R(),l.ta=!1;0<vn.length;)vn.shift()(a);for(h(a),T(!a._main,'compiled without a main, but one is present. if you added it from JS, use Module["onRuntimeInitialized"]'),wn();0<Jn.length;)Jn.shift()(a)}wn()}}}function Er(){var e=Ae,n=K,r=!1;Ae=K=()=>{r=!0};try{Mt(0),["stdout","stderr"].forEach(function(i){(i=wt("/dev/"+i))&&(i=Sn[i.object.rdev])&&i.output&&i.output.length&&(r=!0)})}catch{}Ae=e,K=n,r&&Ce("stdio streams had content in them that was not flushed. you should set EXIT_RUNTIME to 1 (see the Emscripten FAQ), or make sure to emit a newline when you printf etc.")}return Rt(),t.ready})})();class Ke{static async initialize(t,a){let h=await rr({locateFile:(d,w)=>t||w+d,preRun:d=>{typeof a=="object"&&Object.entries(a).forEach(([w,O])=>d.ENV[w]=O)}});return new Ke(h)}constructor(t){this.referenceTracker=new WeakMap,this.referenceMap=new Map,this.availableReferences=[],this.module=t,this.luaL_checkversion_=this.cwrap("luaL_checkversion_",null,["number","number","number"]),this.luaL_getmetafield=this.cwrap("luaL_getmetafield","number",["number","number","string"]),this.luaL_callmeta=this.cwrap("luaL_callmeta","number",["number","number","string"]),this.luaL_tolstring=this.cwrap("luaL_tolstring","string",["number","number","number"]),this.luaL_argerror=this.cwrap("luaL_argerror","number",["number","number","string"]),this.luaL_typeerror=this.cwrap("luaL_typeerror","number",["number","number","string"]),this.luaL_checklstring=this.cwrap("luaL_checklstring","string",["number","number","number"]),this.luaL_optlstring=this.cwrap("luaL_optlstring","string",["number","number","string","number"]),this.luaL_checknumber=this.cwrap("luaL_checknumber","number",["number","number"]),this.luaL_optnumber=this.cwrap("luaL_optnumber","number",["number","number","number"]),this.luaL_checkinteger=this.cwrap("luaL_checkinteger","number",["number","number"]),this.luaL_optinteger=this.cwrap("luaL_optinteger","number",["number","number","number"]),this.luaL_checkstack=this.cwrap("luaL_checkstack",null,["number","number","string"]),this.luaL_checktype=this.cwrap("luaL_checktype",null,["number","number","number"]),this.luaL_checkany=this.cwrap("luaL_checkany",null,["number","number"]),this.luaL_newmetatable=this.cwrap("luaL_newmetatable","number",["number","string"]),this.luaL_setmetatable=this.cwrap("luaL_setmetatable",null,["number","string"]),this.luaL_testudata=this.cwrap("luaL_testudata","number",["number","number","string"]),this.luaL_checkudata=this.cwrap("luaL_checkudata","number",["number","number","string"]),this.luaL_where=this.cwrap("luaL_where",null,["number","number"]),this.luaL_fileresult=this.cwrap("luaL_fileresult","number",["number","number","string"]),this.luaL_execresult=this.cwrap("luaL_execresult","number",["number","number"]),this.luaL_ref=this.cwrap("luaL_ref","number",["number","number"]),this.luaL_unref=this.cwrap("luaL_unref",null,["number","number","number"]),this.luaL_loadfilex=this.cwrap("luaL_loadfilex","number",["number","string","string"]),this.luaL_loadbufferx=this.cwrap("luaL_loadbufferx","number",["number","string|number","number","string|number","string"]),this.luaL_loadstring=this.cwrap("luaL_loadstring","number",["number","string"]),this.luaL_newstate=this.cwrap("luaL_newstate","number",[]),this.luaL_len=this.cwrap("luaL_len","number",["number","number"]),this.luaL_addgsub=this.cwrap("luaL_addgsub",null,["number","string","string","string"]),this.luaL_gsub=this.cwrap("luaL_gsub","string",["number","string","string","string"]),this.luaL_setfuncs=this.cwrap("luaL_setfuncs",null,["number","number","number"]),this.luaL_getsubtable=this.cwrap("luaL_getsubtable","number",["number","number","string"]),this.luaL_traceback=this.cwrap("luaL_traceback",null,["number","number","string","number"]),this.luaL_requiref=this.cwrap("luaL_requiref",null,["number","string","number","number"]),this.luaL_buffinit=this.cwrap("luaL_buffinit",null,["number","number"]),this.luaL_prepbuffsize=this.cwrap("luaL_prepbuffsize","string",["number","number"]),this.luaL_addlstring=this.cwrap("luaL_addlstring",null,["number","string","number"]),this.luaL_addstring=this.cwrap("luaL_addstring",null,["number","string"]),this.luaL_addvalue=this.cwrap("luaL_addvalue",null,["number"]),this.luaL_pushresult=this.cwrap("luaL_pushresult",null,["number"]),this.luaL_pushresultsize=this.cwrap("luaL_pushresultsize",null,["number","number"]),this.luaL_buffinitsize=this.cwrap("luaL_buffinitsize","string",["number","number","number"]),this.lua_newstate=this.cwrap("lua_newstate","number",["number","number"]),this.lua_close=this.cwrap("lua_close",null,["number"]),this.lua_newthread=this.cwrap("lua_newthread","number",["number"]),this.lua_resetthread=this.cwrap("lua_resetthread","number",["number"]),this.lua_atpanic=this.cwrap("lua_atpanic","number",["number","number"]),this.lua_version=this.cwrap("lua_version","number",["number"]),this.lua_absindex=this.cwrap("lua_absindex","number",["number","number"]),this.lua_gettop=this.cwrap("lua_gettop","number",["number"]),this.lua_settop=this.cwrap("lua_settop",null,["number","number"]),this.lua_pushvalue=this.cwrap("lua_pushvalue",null,["number","number"]),this.lua_rotate=this.cwrap("lua_rotate",null,["number","number","number"]),this.lua_copy=this.cwrap("lua_copy",null,["number","number","number"]),this.lua_checkstack=this.cwrap("lua_checkstack","number",["number","number"]),this.lua_xmove=this.cwrap("lua_xmove",null,["number","number","number"]),this.lua_isnumber=this.cwrap("lua_isnumber","number",["number","number"]),this.lua_isstring=this.cwrap("lua_isstring","number",["number","number"]),this.lua_iscfunction=this.cwrap("lua_iscfunction","number",["number","number"]),this.lua_isinteger=this.cwrap("lua_isinteger","number",["number","number"]),this.lua_isuserdata=this.cwrap("lua_isuserdata","number",["number","number"]),this.lua_type=this.cwrap("lua_type","number",["number","number"]),this.lua_typename=this.cwrap("lua_typename","string",["number","number"]),this.lua_tonumberx=this.cwrap("lua_tonumberx","number",["number","number","number"]),this.lua_tointegerx=this.cwrap("lua_tointegerx","number",["number","number","number"]),this.lua_toboolean=this.cwrap("lua_toboolean","number",["number","number"]),this.lua_tolstring=this.cwrap("lua_tolstring","string",["number","number","number"]),this.lua_rawlen=this.cwrap("lua_rawlen","number",["number","number"]),this.lua_tocfunction=this.cwrap("lua_tocfunction","number",["number","number"]),this.lua_touserdata=this.cwrap("lua_touserdata","number",["number","number"]),this.lua_tothread=this.cwrap("lua_tothread","number",["number","number"]),this.lua_topointer=this.cwrap("lua_topointer","number",["number","number"]),this.lua_arith=this.cwrap("lua_arith",null,["number","number"]),this.lua_rawequal=this.cwrap("lua_rawequal","number",["number","number","number"]),this.lua_compare=this.cwrap("lua_compare","number",["number","number","number","number"]),this.lua_pushnil=this.cwrap("lua_pushnil",null,["number"]),this.lua_pushnumber=this.cwrap("lua_pushnumber",null,["number","number"]),this.lua_pushinteger=this.cwrap("lua_pushinteger",null,["number","number"]),this.lua_pushlstring=this.cwrap("lua_pushlstring","string",["number","string|number","number"]),this.lua_pushstring=this.cwrap("lua_pushstring","string",["number","string|number"]),this.lua_pushcclosure=this.cwrap("lua_pushcclosure",null,["number","number","number"]),this.lua_pushboolean=this.cwrap("lua_pushboolean",null,["number","number"]),this.lua_pushlightuserdata=this.cwrap("lua_pushlightuserdata",null,["number","number"]),this.lua_pushthread=this.cwrap("lua_pushthread","number",["number"]),this.lua_getglobal=this.cwrap("lua_getglobal","number",["number","string"]),this.lua_gettable=this.cwrap("lua_gettable","number",["number","number"]),this.lua_getfield=this.cwrap("lua_getfield","number",["number","number","string"]),this.lua_geti=this.cwrap("lua_geti","number",["number","number","number"]),this.lua_rawget=this.cwrap("lua_rawget","number",["number","number"]),this.lua_rawgeti=this.cwrap("lua_rawgeti","number",["number","number","number"]),this.lua_rawgetp=this.cwrap("lua_rawgetp","number",["number","number","number"]),this.lua_createtable=this.cwrap("lua_createtable",null,["number","number","number"]),this.lua_newuserdatauv=this.cwrap("lua_newuserdatauv","number",["number","number","number"]),this.lua_getmetatable=this.cwrap("lua_getmetatable","number",["number","number"]),this.lua_getiuservalue=this.cwrap("lua_getiuservalue","number",["number","number","number"]),this.lua_setglobal=this.cwrap("lua_setglobal",null,["number","string"]),this.lua_settable=this.cwrap("lua_settable",null,["number","number"]),this.lua_setfield=this.cwrap("lua_setfield",null,["number","number","string"]),this.lua_seti=this.cwrap("lua_seti",null,["number","number","number"]),this.lua_rawset=this.cwrap("lua_rawset",null,["number","number"]),this.lua_rawseti=this.cwrap("lua_rawseti",null,["number","number","number"]),this.lua_rawsetp=this.cwrap("lua_rawsetp",null,["number","number","number"]),this.lua_setmetatable=this.cwrap("lua_setmetatable","number",["number","number"]),this.lua_setiuservalue=this.cwrap("lua_setiuservalue","number",["number","number","number"]),this.lua_callk=this.cwrap("lua_callk",null,["number","number","number","number","number"]),this.lua_pcallk=this.cwrap("lua_pcallk","number",["number","number","number","number","number","number"]),this.lua_load=this.cwrap("lua_load","number",["number","number","number","string","string"]),this.lua_dump=this.cwrap("lua_dump","number",["number","number","number","number"]),this.lua_yieldk=this.cwrap("lua_yieldk","number",["number","number","number","number"]),this.lua_resume=this.cwrap("lua_resume","number",["number","number","number","number"]),this.lua_status=this.cwrap("lua_status","number",["number"]),this.lua_isyieldable=this.cwrap("lua_isyieldable","number",["number"]),this.lua_setwarnf=this.cwrap("lua_setwarnf",null,["number","number","number"]),this.lua_warning=this.cwrap("lua_warning",null,["number","string","number"]),this.lua_error=this.cwrap("lua_error","number",["number"]),this.lua_next=this.cwrap("lua_next","number",["number","number"]),this.lua_concat=this.cwrap("lua_concat",null,["number","number"]),this.lua_len=this.cwrap("lua_len",null,["number","number"]),this.lua_stringtonumber=this.cwrap("lua_stringtonumber","number",["number","string"]),this.lua_getallocf=this.cwrap("lua_getallocf","number",["number","number"]),this.lua_setallocf=this.cwrap("lua_setallocf",null,["number","number","number"]),this.lua_toclose=this.cwrap("lua_toclose",null,["number","number"]),this.lua_closeslot=this.cwrap("lua_closeslot",null,["number","number"]),this.lua_getstack=this.cwrap("lua_getstack","number",["number","number","number"]),this.lua_getinfo=this.cwrap("lua_getinfo","number",["number","string","number"]),this.lua_getlocal=this.cwrap("lua_getlocal","string",["number","number","number"]),this.lua_setlocal=this.cwrap("lua_setlocal","string",["number","number","number"]),this.lua_getupvalue=this.cwrap("lua_getupvalue","string",["number","number","number"]),this.lua_setupvalue=this.cwrap("lua_setupvalue","string",["number","number","number"]),this.lua_upvalueid=this.cwrap("lua_upvalueid","number",["number","number","number"]),this.lua_upvaluejoin=this.cwrap("lua_upvaluejoin",null,["number","number","number","number","number"]),this.lua_sethook=this.cwrap("lua_sethook",null,["number","number","number","number"]),this.lua_gethook=this.cwrap("lua_gethook","number",["number"]),this.lua_gethookmask=this.cwrap("lua_gethookmask","number",["number"]),this.lua_gethookcount=this.cwrap("lua_gethookcount","number",["number"]),this.lua_setcstacklimit=this.cwrap("lua_setcstacklimit","number",["number","number"]),this.luaopen_base=this.cwrap("luaopen_base","number",["number"]),this.luaopen_coroutine=this.cwrap("luaopen_coroutine","number",["number"]),this.luaopen_table=this.cwrap("luaopen_table","number",["number"]),this.luaopen_io=this.cwrap("luaopen_io","number",["number"]),this.luaopen_os=this.cwrap("luaopen_os","number",["number"]),this.luaopen_string=this.cwrap("luaopen_string","number",["number"]),this.luaopen_utf8=this.cwrap("luaopen_utf8","number",["number"]),this.luaopen_math=this.cwrap("luaopen_math","number",["number"]),this.luaopen_debug=this.cwrap("luaopen_debug","number",["number"]),this.luaopen_package=this.cwrap("luaopen_package","number",["number"]),this.luaL_openlibs=this.cwrap("luaL_openlibs",null,["number"])}lua_remove(t,a){this.lua_rotate(t,a,-1),this.lua_pop(t,1)}lua_pop(t,a){this.lua_settop(t,-a-1)}luaL_getmetatable(t,a){return this.lua_getfield(t,y,a)}lua_yield(t,a){return this.lua_yieldk(t,a,0,null)}lua_upvalueindex(t){return y-t}ref(t){let a=this.referenceTracker.get(t);if(a)return a.refCount++,a.index;let h=this.availableReferences.pop(),d=h===void 0?this.referenceMap.size+1:h;return this.referenceMap.set(d,t),this.referenceTracker.set(t,{refCount:1,index:d}),this.lastRefIndex=d,d}unref(t){let a=this.referenceMap.get(t);if(a===void 0)return;let h=this.referenceTracker.get(a);if(h===void 0){this.referenceTracker.delete(a),this.availableReferences.push(t);return}h.refCount--,h.refCount<=0&&(this.referenceTracker.delete(a),this.referenceMap.delete(t),this.availableReferences.push(t))}getRef(t){return this.referenceMap.get(t)}getLastRefIndex(){return this.lastRefIndex}printRefs(){for(let[t,a]of this.referenceMap.entries())console.log(t,a)}cwrap(t,a,h){return h.some(w=>w==="string|number")?(...w)=>{let O=[],D=h.map((R,$)=>{var V;if(R==="string|number"){if(typeof w[$]=="number")return"number";if(((V=w[$])===null||V===void 0?void 0:V.length)>1024){let H=this.module.stringToNewUTF8(w[$]);return w[$]=H,O.push(H),"number"}else return"string"}return R});try{return this.module.ccall(t,a,D,w)}finally{for(let R of O)this.module._free(R)}}:(...w)=>this.module.ccall(t,a,h,w)}}var ar="1.16.0";class ir{constructor(t,a){var h;t===void 0&&(typeof window=="object"&&typeof window.document<"u"||typeof self=="object"&&((h=self?.constructor)===null||h===void 0?void 0:h.name)==="DedicatedWorkerGlobalScope")&&(t=`https://unpkg.com/wasmoon@${ar}/dist/glue.wasm`),this.luaWasmPromise=Ke.initialize(t,a)}async mountFile(t,a){this.mountFileSync(await this.getLuaModule(),t,a)}mountFileSync(t,a,h){let d=a.lastIndexOf("/"),w=a.substring(d+1),O=a.substring(0,a.length-w.length-1);if(O.length>0){let D=O.split("/").reverse(),R="";for(;D.length;){let $=D.pop();if(!$)continue;let V=`${R}/${$}`;try{t.module.FS.mkdir(V)}catch{}R=V}}t.module.FS.writeFile(a,h)}async createEngine(t={}){return new Gn(await this.getLuaModule(),t)}async getLuaModule(){return this.luaWasmPromise}}m.Decoration=_,m.LUAI_MAXSTACK=v,m.LUA_MULTRET=c,m.LUA_REGISTRYINDEX=y,m.LuaEngine=Gn,m.LuaFactory=ir,m.LuaGlobal=re,m.LuaMultiReturn=E,m.LuaRawResult=ce,m.LuaThread=G,m.LuaTimeoutError=F,m.LuaTypeExtension=Q,m.LuaWasm=Ke,m.PointerSize=o,m.decorate=x,m.decorateFunction=de,m.decorateProxy=Wn,m.decorateUserdata=er}))});var Ur={};Ar(Ur,{boot:()=>Dr});var Bt=Pt(Dt(),1);var Rr="SCTA";function Cr(m,s){let o=new Uint8Array(s),c=0,v=0;for(;c<m.length;){let y=m[c++],F=y>>4;if(F===15){let E;do E=m[c++],F+=E;while(E===255)}if(o.set(m.subarray(c,c+F),v),c+=F,v+=F,c>=m.length)break;let _=m[c]|m[c+1]<<8;c+=2;let x=y&15;if(x===15){let E;do E=m[c++],x+=E;while(E===255)}x+=4;let L=v-_;for(let E=0;E<x;E++)o[v++]=o[L++]}if(v!==s)throw new Error(`corrupted asset (${v} of ${s} bytes)`);return o}var dn=class{constructor(s){let o=new Uint8Array(s),c=new DataView(s);if(String.fromCharCode(...o.subarray(0,4))!==Rr)throw new Error("assets.scta is not a Sucata 2.1 archive, build the game again");let y=c.getUint32(4,!0);if(y!==2)throw new Error(`unsupported archive version ${y}`);let F=Number(c.getBigUint64(8,!0)),_=new TextDecoder().decode(o.subarray(16,16+F));this.bytes=o,this.payload=16+F,this.entries=new Map;for(let x of JSON.parse(_))this.entries.set(x.path.toLowerCase(),x);this.cache=new Map}entry(s){return this.entries.get(Xe(s).toLowerCase())}has(s){return this.entry(s)!==void 0}bytesOf(s){let o=this.entry(s);if(!o)return null;let c=this.payload+o.offset,v=this.bytes.subarray(c,c+o.size);return o.compressed?Cr(v,o.raw_size):v}text(s){let o=Xe(s).toLowerCase();if(this.cache.has(o))return this.cache.get(o);let c=this.bytesOf(s),v=c?new TextDecoder().decode(c):null;return this.cache.set(o,v),v}list(s){let o=Xe(s).toLowerCase().replace(/\/?$/,"/"),c=new Set;for(let v of this.entries.values()){let y=v.path.toLowerCase();if(o==="/"||y.startsWith(o)){let F=v.path.slice(o==="/"?0:o.length);c.add(F.split("/")[0])}}return[...c]}};function Xe(m){return String(m).replace(/^addon:\/\//,"@addons/").replace(/^(src|build):\/\//,"").replace(/^\/+/,"")}var Vn="Arial, Helvetica, sans-serif",hn=class{constructor(s,o,c){this.dpr=1,this.cssW=800,this.cssH=600,this.canvas=s,this.ctx=s.getContext("2d"),this.archive=o,this.warn=c,this.images=new Map,this.sprites=[null],this.spriteKeys=new Map,this.fonts=[null],this.fontKeys=new Map,this.tinted=new Map,this.commands=[],this.seq=0,this.gameWidth=800,this.gameHeight=600,this.keepAspect=0,this.background="rgb(0,0,0)",this.camera={x:0,y:0,zoom:1,rotation:0},this.view={x:0,y:0,sx:1,sy:1}}setGameSize(s,o){this.gameWidth=s,this.gameHeight=o}setBackground(s,o,c,v){this.background=je(s,o,c,v)}resize(){let s=window.devicePixelRatio||1,o=window.innerWidth,c=window.innerHeight;this.canvas.width=Math.round(o*s),this.canvas.height=Math.round(c*s),this.canvas.style.width=`${o}px`,this.canvas.style.height=`${c}px`,this.dpr=s,this.cssW=o,this.cssH=c}layout(){let s=this.canvas.width,o=this.canvas.height;if(this.keepAspect>0){let c=s/this.gameWidth,v=o/this.gameHeight,y=this.keepAspect===2?Math.max(c,v):Math.min(c,v);this.view={x:(s-this.gameWidth*y)/2,y:(o-this.gameHeight*y)/2,sx:y,sy:y}}else this.gameWidth=Math.round(this.cssW),this.gameHeight=Math.round(this.cssH),this.view={x:0,y:0,sx:this.dpr,sy:this.dpr}}toGame(s,o){let c=this.canvas.getBoundingClientRect(),v=(s-c.left)*this.dpr,y=(o-c.top)*this.dpr;return[(v-this.view.x)/this.view.sx,(y-this.view.y)/this.view.sy]}image(s){let o=this.images.get(s);if(o)return o;o={ready:!1,bitmap:null,width:0,height:0,logicalW:0,logicalH:0},this.images.set(s,o);let c=this.archive.entry(s),v=this.archive.bytesOf(s);return v?(createImageBitmap(new Blob([v])).then(y=>{o.bitmap=y,o.width=y.width,o.height=y.height,o.logicalW=c&&c.width>0?c.width:y.width,o.logicalH=c&&c.height>0?c.height:y.height,o.ready=!0}),o):(this.warn(`texture not found: ${s}`),o)}sprite(s,o,c,v,y,F,_,x,L,E){let Z=[s,o,c,v,y,F,_,x,L,E].join("|"),G=this.spriteKeys.get(Z);return G||(G=this.sprites.length,this.sprites.push({path:s,color:[o??1,c??1,v??1,y??1],atlas:F>0?{w:F,h:_||F,spacing:x||0,margin:L||0,index:E||0}:null,key:Z}),this.spriteKeys.set(Z,G),G)}font(s){let o=this.fontKeys.get(s);if(o)return o;o=this.fonts.length;let c=`sucata-font-${o}`,v={family:Vn};this.fonts.push(v),this.fontKeys.set(s,o);let y=this.archive.bytesOf(s);return y?(new FontFace(c,y).load().then(F=>{document.fonts.add(F),v.family=`"${c}", ${Vn}`}).catch(()=>this.warn(`could not load font ${s}`)),o):(this.warn(`font not found: ${s}`),o)}preload(s){this.image(s)}rect(s,o,c,v,y,F,_,x,L,E,Z,G,re,Q,ue){this.commands.push({kind:0,z:F||0,seq:this.seq++,tex:s,x:o,y:c,w:v,h:y,rotation:_||0,scaleX:x??1,scaleY:L??x??1,originX:E||0,originY:Z??E??0,fixed:!!G,tiled:!!re,tileW:Q||0,tileH:ue||Q||0})}shape(s,o,c,v,y,F,_,x,L,E,Z,G,re,Q,ue){let fe;if(s){let ce=this.sprites[s],de=ce?ce.color:[1,1,1,1];fe=je(de[0],de[1],de[2],de[3])}else fe=je(o??1,c??1,v??1,y??1);this.commands.push({kind:2,z:F||0,seq:this.seq++,color:fe,fixed:!!_,points:[x,L,E,Z,G,re,Q,ue]})}text(s,o,c,v,y,F,_,x,L,E,Z,G,re,Q,ue,fe,ce,de){this.commands.push({kind:1,z:y||0,seq:this.seq++,str:s,x:o,y:c,size:v||16,color:je(F??1,_??1,x??1,L??1),fixed:!!E,font:Z||0,align:G||0,maxWidth:re||0,rotation:Q||0,scaleX:ue??1,scaleY:fe??ue??1,originX:ce||0,originY:de??ce??0})}setCamera(s,o,c,v){this.camera.x=s,this.camera.y=o,this.camera.zoom=c,this.camera.rotation=v}frame(){let s=this.ctx;this.layout(),s.setTransform(1,0,0,1,0,0),s.fillStyle="#000",s.fillRect(0,0,this.canvas.width,this.canvas.height);let{x:o,y:c,sx:v,sy:y}=this.view;s.save(),s.beginPath(),s.rect(o,c,this.gameWidth*v,this.gameHeight*y),s.clip(),s.fillStyle=this.background,s.fillRect(o,c,this.gameWidth*v,this.gameHeight*y),s.imageSmoothingEnabled=!1;let F=this.commands;F.sort((_,x)=>_.z-x.z||_.seq-x.seq);for(let _ of F){if(s.setTransform(v,0,0,y,o,c),!_.fixed){let x=this.camera;s.translate(-x.x,-x.y),s.scale(x.zoom,x.zoom),x.rotation&&s.rotate(x.rotation)}_.kind===0?this.drawRect(s,_):_.kind===2?this.drawShape(s,_):this.drawText(s,_)}s.restore(),this.commands=[],this.seq=0}applyLocal(s,o,c,v){s.translate(o.x,o.y),o.rotation&&s.rotate(o.rotation),s.scale(o.scaleX,o.scaleY),s.translate(-o.originX*c,-o.originY*v)}drawShape(s,o){let c=o.points;s.fillStyle=o.color,s.beginPath(),s.moveTo(c[0],c[1]),s.lineTo(c[2],c[3]),s.lineTo(c[4],c[5]),s.lineTo(c[6],c[7]),s.closePath(),s.fill()}drawRect(s,o){let c=this.sprites[o.tex];if(this.applyLocal(s,o,o.w,o.h),!c||c.path===""){let F=c?c.color:[1,1,1,1];s.fillStyle=je(F[0],F[1],F[2],F[3]),s.fillRect(0,0,o.w,o.h);return}let v=this.image(c.path);if(!v.ready)return;let y=this.source(c,v,o.tiled);if(y){if(s.globalAlpha=c.color[3],o.tiled){let F=o.tileW||(c.atlas?c.atlas.w:v.logicalW),_=o.tileH||(c.atlas?c.atlas.h:v.logicalH),x=s.createPattern(y.canvas||y.image,"repeat"),L=y.canvas?y.canvas.width:y.image.width,E=y.canvas?y.canvas.height:y.image.height;x.setTransform(new DOMMatrix().scale(F/L,_/E)),s.fillStyle=x,s.fillRect(0,0,o.w,o.h)}else y.canvas?s.drawImage(y.canvas,0,0,o.w,o.h):s.drawImage(y.image,y.sx,y.sy,y.sw,y.sh,0,0,o.w,o.h);s.globalAlpha=1}}source(s,o,c){let v=s.color[0]!==1||s.color[1]!==1||s.color[2]!==1,y=0,F=0,_=o.width,x=o.height;if(s.atlas){let E=s.atlas,Z=o.width/o.logicalW,G=o.height/o.logicalH,re=E.w+E.spacing,Q=Math.max(1,Math.floor((o.logicalW-2*E.margin+E.spacing)/re)),ue=E.index%Q,fe=Math.floor(E.index/Q);y=(E.margin+ue*re)*Z,F=(E.margin+fe*(E.h+E.spacing))*G,_=E.w*Z,x=E.h*G}if(!v&&!(c&&s.atlas))return{image:o.bitmap,sx:y,sy:F,sw:_,sh:x};let L=this.tinted.get(s.key);if(!L){L=document.createElement("canvas"),L.width=Math.max(1,Math.round(_)),L.height=Math.max(1,Math.round(x));let E=L.getContext("2d");E.imageSmoothingEnabled=!1,E.drawImage(o.bitmap,y,F,_,x,0,0,L.width,L.height),v&&(E.globalCompositeOperation="multiply",E.fillStyle=je(s.color[0],s.color[1],s.color[2],1),E.fillRect(0,0,L.width,L.height),E.globalCompositeOperation="destination-in",E.drawImage(o.bitmap,y,F,_,x,0,0,L.width,L.height)),this.tinted.set(s.key,L)}return{canvas:L}}fontString(s){let o=this.fonts[s.font];return`${s.size}px ${o?o.family:Vn}`}measure(s,o){return this.ctx.font=this.fontString(o),this.ctx.measureText(s).width}wrap(s,o){let c=[];for(let v of String(s).split(`
`)){if(o.maxWidth<=0){c.push(v);continue}let y="";for(let F of v.split(" ")){let _=y?`${y} ${F}`:F;y&&this.measure(_,o)>o.maxWidth?(c.push(y),y=F):y=_}c.push(y)}return c}drawText(s,o){let c=this.wrap(o.str,o);s.font=this.fontString(o),s.fillStyle=o.color,s.textBaseline="alphabetic";let y=s.measureText("Mg").fontBoundingBoxAscent??o.size*.8,F=Math.max(...c.map(x=>s.measureText(x).width),0);this.applyLocal(s,o,F,c.length*o.size);let _=y/2;for(let x of c){let L=s.measureText(x).width,E=0;o.maxWidth>0?o.align===1?E=o.maxWidth/2-L/2:o.align===2&&(E=o.maxWidth-L):o.align===1?E=-L/2:o.align===2&&(E=-L),s.fillText(x,E,_),_+=o.size}}};function je(m,s,o,c){let v=y=>Math.round(Math.max(0,Math.min(1,y))*255);return`rgba(${v(m)},${v(s)},${v(o)},${Math.max(0,Math.min(1,c??1))})`}var fn=class{constructor(s,o){this.archive=s,this.warn=o,this.ctx=null,this.buffers=new Map,this.groups=new Map,this.sounds=new Map,this.nextId=0}unlock(){if(!this.ctx){let s=window.AudioContext||window.webkitAudioContext;this.ctx=new s}this.ctx.state==="suspended"&&this.ctx.resume()}group(s){let o=this.groups.get(s);return o||(o={volume:1,pitch:1,gain:null},this.groups.set(s,o)),!o.gain&&this.ctx&&(o.gain=this.ctx.createGain(),o.gain.gain.value=o.volume,o.gain.connect(this.ctx.destination)),o}buffer(s){let o=this.buffers.get(s);if(o)return o;let c=this.archive.bytesOf(s);if(!c)this.warn(`sound not found: ${s}`),o=Promise.resolve(null);else{let v=c.slice().buffer;o=this.ctx.decodeAudioData(v).catch(()=>(this.warn(`this browser cannot decode ${s}; convert it to .mp3 or .wav`),null))}return this.buffers.set(s,o),o}play(s,o,c,v,y){let F=++this.nextId;if(!this.ctx)return F;let _={path:s,volume:o??1,pitch:c??1,group:v||"default",loop:!!y,source:null,gain:null,paused:!1,stopped:!1,offset:0,startedAt:0,buffer:null};return this.sounds.set(F,_),this.buffer(s).then(x=>{if(!x||_.stopped){this.sounds.delete(F);return}_.buffer=x,_.paused||this.start(F,_)}),F}start(s,o){let c=this.group(o.group),v=this.ctx.createBufferSource();v.buffer=o.buffer,v.loop=o.loop,v.playbackRate.value=o.pitch*c.pitch;let y=this.ctx.createGain();y.gain.value=o.volume,v.connect(y).connect(c.gain),v.onended=()=>{!o.paused&&!o.loop&&this.sounds.delete(s)},o.startedAt=this.ctx.currentTime-o.offset/(o.pitch*c.pitch),v.start(0,o.offset%o.buffer.duration),o.source=v,o.gain=y}stop(s){let o=this.sounds.get(s);o&&(o.stopped=!0,o.source&&o.source.stop(),this.sounds.delete(s))}pause(s){let o=this.sounds.get(s);if(!(!o||o.paused)&&(o.paused=!0,o.source)){let c=this.group(o.group);o.offset=(this.ctx.currentTime-o.startedAt)*o.pitch*c.pitch,o.source.onended=null,o.source.stop(),o.source=null}}unpause(s){let o=this.sounds.get(s);!o||!o.paused||(o.paused=!1,o.buffer&&this.start(s,o))}getVolume(s){let o=this.sounds.get(s);return o?o.volume:0}setVolume(s,o){let c=this.sounds.get(s);c&&(c.volume=o,c.gain&&(c.gain.gain.value=o))}getPitch(s){let o=this.sounds.get(s);return o?o.pitch:0}setPitch(s,o){let c=this.sounds.get(s);c&&(c.pitch=o,c.source&&(c.source.playbackRate.value=o*this.group(c.group).pitch))}getGroupVolume(s){return this.group(s).volume}setGroupVolume(s,o){let c=this.group(s);c.volume=o,c.gain&&(c.gain.gain.value=o)}getGroupPitch(s){return this.group(s).pitch}setGroupPitch(s,o){let c=this.group(s);c.pitch=o;for(let v of this.sounds.values())v.group===s&&v.source&&(v.source.playbackRate.value=v.pitch*o)}};var Ut="2.1.0",jt=`unpack = unpack or table.unpack
loadstring = loadstring or load
table.maxn = table.maxn or function(t)
  local max = 0
  for k in pairs(t) do
    if type(k) == "number" and k > max then
      max = k
    end
  end
  return max
end
table.getn = table.getn or function(t)
  return #t
end
math.pow = math.pow or function(x, y)
  return x ^ y
end
math.atan2 = math.atan2 or function(y, x)
  return math.atan(y, x)
end
math.ldexp = math.ldexp or function(m, e)
  return m * 2.0 ^ e
end
math.log10 = math.log10 or function(x)
  return math.log(x, 10)
end
math.cosh = math.cosh or function(x)
  return (math.exp(x) + math.exp(-x)) / 2
end
math.sinh = math.sinh or function(x)
  return (math.exp(x) - math.exp(-x)) / 2
end
math.tanh = math.tanh or function(x)
  local a, b = math.exp(x), math.exp(-x)
  return (a - b) / (a + b)
end

local raw_tostring = tostring
tostring = function(value)
  if math.type(value) == "float" and value == math.floor(value) and value > -2 ^ 53 and value < 2 ^ 53 then
    return raw_tostring(math.tointeger(value))
  end
  return raw_tostring(value)
end

local raw_format = string.format
local INTEGER_SPECS = { d = true, i = true, c = true, o = true, x = true, X = true }
string.format = function(fmt, ...)
  if type(fmt) ~= "string" or not fmt:find("%", 1, true) then
    return raw_format(fmt, ...)
  end
  local args = table.pack(...)
  local index = 0
  for _, spec in fmt:gmatch("%%([-+ #0]*%d*%.?%d*)([%a%%])") do
    if spec ~= "%" then
      index = index + 1
      local value = args[index]
      if INTEGER_SPECS[spec] and math.type(value) == "float" then
        args[index] = value >= 0 and math.floor(value) or math.ceil(value)
      elseif spec == "s" and math.type(value) == "float" then
        args[index] = tostring(value)
      end
    end
  end
  return raw_format(fmt, table.unpack(args, 1, args.n))
end

function setfenv(fn, env)
  if type(fn) ~= "function" then
    if sucata and sucata._unsupported then
      sucata._unsupported("setfenv with a stack level", 3)
    end
    return nil
  end
  local i = 1
  while true do
    local name = debug.getupvalue(fn, i)
    if name == "_ENV" then
      debug.upvaluejoin(fn, i, function()
        return env
      end, 1)
      return fn
    elseif name == nil then
      return fn
    end
    i = i + 1
  end
end

function getfenv(fn)
  if type(fn) ~= "function" then
    return _G
  end
  local i = 1
  while true do
    local name, value = debug.getupvalue(fn, i)
    if name == "_ENV" then
      return value
    elseif name == nil then
      return _G
    end
    i = i + 1
  end
end

local function tobit(x)
  x = math.tointeger(x) or math.floor(x)
  x = x & 0xFFFFFFFF
  if x >= 0x80000000 then
    x = x - 0x100000000
  end
  return x
end

local function fold(op)
  return function(a, ...)
    local result = tobit(a)
    for i = 1, select("#", ...) do
      result = op(result, tobit((select(i, ...))))
    end
    return tobit(result)
  end
end

bit = {
  tobit = tobit,
  band = fold(function(a, b)
    return a & b
  end),
  bor = fold(function(a, b)
    return a | b
  end),
  bxor = fold(function(a, b)
    return a ~ b
  end),
  bnot = function(a)
    return tobit(~tobit(a))
  end,
  lshift = function(a, n)
    return tobit(tobit(a) << (tobit(n) & 31))
  end,
  rshift = function(a, n)
    return tobit((tobit(a) & 0xFFFFFFFF) >> (tobit(n) & 31))
  end,
  arshift = function(a, n)
    return tobit(math.floor(tobit(a) / 2 ^ (tobit(n) & 31)))
  end,
  tohex = function(a, n)
    return raw_format("%0" .. (n or 8) .. "x", tobit(a) & 0xFFFFFFFF)
  end,
}
`,zt=`local js = {}
for name, value in pairs(_G) do
  if type(name) == "string" and name:sub(1, 5) == "__js_" then
    js[name:sub(6)] = value
  end
end
for name in pairs(js) do
  _G["__js_" .. name] = nil
end

sucata = {}

local traceback = debug.traceback
local report_error = js.error

local warned = {}

local function where(level)
  local info = debug.getinfo(level + 1, "Sl")
  if info and info.currentline and info.currentline > 0 then
    return info.short_src .. ":" .. info.currentline
  end
  return "unknown location"
end

local function unsupported(feature, level)
  if warned[feature] then
    return
  end
  warned[feature] = true
  js.warn(feature .. " is not supported on the web (" .. where((level or 3)) .. ")")
end
sucata._unsupported = unsupported

local MOUSE = 512
local MAX_GAMEPADS = 8

local function zeros(n)
  local t = {}
  for i = 0, n - 1 do
    t[i] = 0
  end
  return t
end

local T = { delta = 0.016, raw_delta = 0.016, time_scale = 1, fps = 60 }
local I = {
  keys_down = {},
  keys_pressed = {},
  keys_released = {},
  btn_down = {},
  btn_pressed = {},
  btn_released = {},
  mods = 0,
  mouse_pos = zeros(2),
  mouse_delta = zeros(2),
  scroll = zeros(2),
  last_char = 0,
}
local M = { x = 0, y = 0 }
local C = { position = zeros(2), zoom = 1, rotation = 0 }
local S = { tick_ms = 0, draw_ms = 0, frame_ms = 0, texture_bytes = 0, draw_calls = 0, textures = 0 }
local screen = { width = 800, height = 600 }
local pads = {}
for slot = 0, MAX_GAMEPADS - 1 do
  pads[slot] = { connected = 0, held = {}, pressed = {}, released = {}, axes = zeros(8), mask = 0 }
end

local hoverables = {}
local hover = nil

local api = {
  time = T,
  input = I,
  screen = screen,
  mouse = M,
  camera = C,
  gamepads = pads,
  stats = S,
  is_hover = function(id, _, x, y, w, h, z, fixed)
    hoverables[#hoverables + 1] = { id = id, x = x, y = y, w = w, h = h, z = z, fixed = fixed ~= 0 }
    return id == hover and 1 or 0
  end,
}

local MAX_ERRORS = 20
local errors = {}

local function push_error(msg)
  errors[#errors + 1] = msg
  if #errors > MAX_ERRORS then
    table.remove(errors, 1)
  end
end

local runtime = {
  api = api,
  traceback = traceback,
  errors = errors,
  push_error = push_error,
  report = function(where_, err)
    local msg = where_ .. " " .. tostring(err)
    push_error(msg)
    report_error(msg)
  end,
}
sucata._runtime = runtime
sucata.debug = false
sucata.meta = { OS = "web", VERSION = js.version() }

local keys = {}
local next_code = 0
local function key(...)
  next_code = next_code + 1
  for i = 1, select("#", ...) do
    keys[(select(i, ...))] = next_code
  end
end
for c = string.byte("a"), string.byte("z") do
  key(string.char(c))
end
key("space", " ")
key("escape", "esc")
key("enter", "return")
key("shift")
key("ctrl", "control")
key("alt")
key("apostrophe")
key("tab")
key("up")
key("down")
key("left")
key("right")
for n = 1, 12 do
  key("f" .. n)
end
key("grave")
keys.mouse_left = MOUSE
keys.mouse_right = MOUSE + 1
keys.mouse_middle = MOUSE + 2

sucata._keys = keys
sucata._mouse_offset = MOUSE
sucata._max_gamepads = MAX_GAMEPADS
sucata._gamepad_buttons = {
  a = 0, b = 1, x = 2, y = 3, back = 4, guide = 5, start = 6, left_stick = 7, right_stick = 8,
  left_shoulder = 9, right_shoulder = 10, dpad_up = 11, dpad_down = 12, dpad_left = 13, dpad_right = 14,
}
sucata._gamepad_axes = { left_x = 0, left_y = 1, right_x = 2, right_y = 3, trigger_left = 4, trigger_right = 5 }
sucata._gamepad_name = function(slot)
  return js.pad_name(slot)
end
sucata._gamepad_rumble = function(slot, triggers, a, b, ms)
  return js.pad_rumble(slot, triggers and true or false, a, b, ms) == true
end
sucata._gamepad_can_rumble = function(slot, triggers)
  return js.pad_can_rumble(slot, triggers and true or false) == true
end

local graphic = {}
sucata.graphic = graphic

local function make_sprite(path, r, g, b, a, cw, ch, spacing, margin, index)
  return js.sprite(path, r, g, b, a, cw, ch, spacing, margin, index)
end

graphic.load_texture = function(path, r, g, b, a)
  if type(path) ~= "string" then
    error("load_texture: path must be a string", 2)
  end
  return make_sprite(path, r, g, b, a)
end

graphic.color = function(r, g, b, a)
  return make_sprite("", r, g, b, a)
end

graphic.load_atlas = function(path, cell_w, cell_h, spacing, margin, r, g, b, a)
  if type(path) ~= "string" then
    error("load_atlas: path must be a string", 2)
  end
  if type(cell_w) ~= "number" or cell_w <= 0 then
    error("load_atlas: cell width must be a positive number", 2)
  end
  cell_h = cell_h or cell_w
  spacing = spacing or 0
  margin = margin or 0
  return setmetatable({}, {
    __index = function(frames, index)
      if type(index) ~= "number" or index < 1 or index % 1 ~= 0 then
        return nil
      end
      local handle = make_sprite(path, r, g, b, a, cell_w, cell_h, spacing, margin, index - 1)
      rawset(frames, index, handle)
      return handle
    end,
  })
end

graphic.load_font = function(path)
  if type(path) ~= "string" then
    error("load_font: path must be a string", 2)
  end
  return js.font(path)
end

local textures = {}
local fonts = {}

local function texture_of(value)
  if value == nil then
    return 0
  end
  local handle = textures[value]
  if handle then
    return handle
  end
  if type(value) ~= "string" then
    error("texture must be a handle from load_texture, load_atlas or color, or a path", 3)
  end
  handle = make_sprite(value)
  textures[value] = handle
  return handle
end

local function font_of(value)
  if value == nil then
    return 0
  end
  if type(value) == "number" then
    return value
  end
  local handle = fonts[value]
  if handle then
    return handle
  end
  if type(value) ~= "string" then
    error("font must be a handle from load_font or a path", 3)
  end
  handle = js.font(value)
  fonts[value] = handle
  return handle
end

local function check_shader(shader)
  if shader ~= nil and shader ~= 0 then
    unsupported("custom shaders", 4)
  end
end

local js_rect = js.rect
graphic.rect = function(tex, x, y, w, h, z, rotation, scale_x, scale_y, origin_x, origin_y, fixed,
                        tiled, tile_w, tile_h, shader)
  if type(tex) ~= "number" then
    tex = texture_of(tex)
  end
  if shader then
    check_shader(shader)
  end
  js_rect(tex, x, y, w, h, z or 0, rotation, scale_x, scale_y, origin_x, origin_y, fixed == true,
    tiled == true, tile_w, tile_h)
end

local js_shape = js.shape
local sqrt = math.sqrt
local shape_tex, shape_r, shape_g, shape_b, shape_a = 0, 1, 1, 1, 1

local function shape_color(color, fn)
  if color == nil or color == true then
    shape_tex, shape_r, shape_g, shape_b, shape_a = 0, 1, 1, 1, 1
  elseif type(color) == "number" then
    shape_tex = color
  elseif type(color) == "table" then
    shape_tex = 0
    shape_r = color.r or color[1] or 1
    shape_g = color.g or color[2] or 1
    shape_b = color.b or color[3] or 1
    shape_a = color.a or color[4] or 1
  else
    error(fn .. ": color must be a handle from graphic.color or a table {r, g, b, a}", 3)
  end
end

local function vector(v, fn, name)
  if type(v) ~= "table" then
    error(fn .. ": " .. name .. " must be a Vector2 {x = ..., y = ...}", 3)
  end
  return v.x or v[1] or 0, v.y or v[2] or 0
end

local function emit_shape(z, fixed, ax, ay, bx, by, cx, cy, dx, dy)
  js_shape(shape_tex, shape_r, shape_g, shape_b, shape_a, z or 0, fixed == true, ax, ay, bx, by, cx, cy, dx, dy)
end

local function emit_line(ax, ay, bx, by, thickness, z, fixed)
  local dx, dy = bx - ax, by - ay
  local length = sqrt(dx * dx + dy * dy)
  if length == 0 then
    return
  end
  local half = (thickness or 1) * 0.5 / length
  local nx, ny = -dy * half, dx * half
  emit_shape(z, fixed, ax + nx, ay + ny, ax - nx, ay - ny, bx - nx, by - ny, bx + nx, by + ny)
end

graphic.pixel = function(points, color, z, size, fixed)
  if type(points) ~= "table" then
    error("pixel: points must be a Vector2 or a list of Vector2", 2)
  end
  shape_color(color, "pixel")
  size = size or 1
  if points.x ~= nil or type(points[1]) == "number" then
    local x, y = vector(points, "pixel", "position")
    emit_shape(z, fixed, x, y, x, y + size, x + size, y + size, x + size, y)
    return
  end
  for i = 1, #points do
    local x, y = vector(points[i], "pixel", "position")
    emit_shape(z, fixed, x, y, x, y + size, x + size, y + size, x + size, y)
  end
end

graphic.line = function(from, to, color, thickness, z, fixed)
  local ax, ay = vector(from, "line", "from")
  local bx, by = vector(to, "line", "to")
  shape_color(color, "line")
  emit_line(ax, ay, bx, by, thickness, z, fixed)
end

graphic.triangle = function(a, b, c, fill, z, fixed, outline, thickness)
  local ax, ay = vector(a, "triangle", "a")
  local bx, by = vector(b, "triangle", "b")
  local cx, cy = vector(c, "triangle", "c")
  if fill ~= false then
    shape_color(fill, "triangle")
    emit_shape(z, fixed, ax, ay, bx, by, cx, cy, cx, cy)
  end
  if outline ~= nil and outline ~= false then
    shape_color(outline, "triangle")
    emit_line(ax, ay, bx, by, thickness, z, fixed)
    emit_line(bx, by, cx, cy, thickness, z, fixed)
    emit_line(cx, cy, ax, ay, thickness, z, fixed)
  end
end

local ALIGN = { left = 0, center = 1, right = 2 }
local js_text = js.text
graphic.text = function(str, x, y, size, z, r, g, b, a, fixed, font, align, max_width,
                        rotation, scale_x, scale_y, origin_x, origin_y, shader)
  if type(str) ~= "string" then
    str = tostring(str)
  end
  if shader then
    check_shader(shader)
  end
  js_text(str, x, y, size or 16, z or 0, r, g, b, a, fixed == true, font_of(font), ALIGN[align] or 0,
    max_width or 0, rotation, scale_x, scale_y, origin_x, origin_y)
end

graphic.set_background_color = function(color)
  if type(color) ~= "table" then
    error("set_background_color: color must be a table", 2)
  end
  js.background(color[1] or color.r or 0, color[2] or color.g or 0, color[3] or color.b or 0, color[4] or color.a or 1)
end

graphic.preload_texture = function(path)
  js.preload(path)
end

local hot_threshold = 300
graphic.get_hot_texture_threshold = function()
  return hot_threshold
end
graphic.set_hot_texture_threshold = function(value)
  hot_threshold = value
end

graphic.load_shader = function()
  unsupported("custom shaders (sucata.graphic.load_shader)")
  return nil
end
graphic.add_post_processing = function()
  unsupported("post-processing (sucata.graphic.add_post_processing)")
end
graphic.set_post_processing_args = function()
  unsupported("post-processing (sucata.graphic.set_post_processing_args)")
end
graphic.remove_post_processing = function()
  unsupported("post-processing (sucata.graphic.remove_post_processing)")
end

sucata.camera = {
  get_camera_position = function()
    return C.position[0], C.position[1]
  end,
  set_camera_position = function(x, y)
    C.position[0], C.position[1] = x, y
  end,
  get_camera_rotation = function()
    return C.rotation
  end,
  set_camera_rotation = function(rotation)
    C.rotation = rotation
  end,
  get_camera_zoom = function()
    return C.zoom
  end,
  set_camera_zoom = function(zoom)
    C.zoom = zoom
  end,
}

local win = {
  width = 800,
  height = 600,
  title = "Sucata",
  vsync = 1,
  max_fps = 60,
  fullscreen = false,
  keep_aspect = 0,
  mouse_visible = true,
  mouse_lock = false,
  icon = "",
  cursor = "default",
}
local init_callback = nil

local function flag(value)
  if type(value) == "boolean" then
    return value and 1 or 0
  end
  return tonumber(value) or 0
end

sucata.window = {
  set_window_size = function(width, height)
    win.width, win.height = width, height
    js.window_size(width, height)
  end,
  get_window_size = function()
    return win.width, win.height
  end,
  set_window_title = function(title)
    win.title = tostring(title)
    js.title(win.title)
  end,
  get_window_title = function()
    return win.title
  end,
  set_keep_aspect = function(keep)
    win.keep_aspect = flag(keep)
    js.keep_aspect(win.keep_aspect)
  end,
  get_keep_aspect = function()
    return win.keep_aspect
  end,
  set_fullscreen = function(fullscreen)
    win.fullscreen = fullscreen == true
    js.fullscreen(win.fullscreen)
  end,
  get_fullscreen = function()
    return win.fullscreen
  end,
  set_vsync = function(vsync)
    win.vsync = vsync
  end,
  get_vsync = function()
    return win.vsync
  end,
  set_max_fps = function(max_fps)
    win.max_fps = max_fps
    js.max_fps(max_fps)
  end,
  get_max_fps = function()
    return win.max_fps
  end,
  set_mouse_visible = function(visible)
    win.mouse_visible = visible == true
    js.mouse_visible(win.mouse_visible)
  end,
  get_mouse_visible = function()
    return win.mouse_visible
  end,
  set_mouse_lock = function(locked)
    win.mouse_lock = locked == true
    js.mouse_lock(win.mouse_lock)
  end,
  get_mouse_lock = function()
    return win.mouse_lock
  end,
  set_cursor = function(cursor)
    win.cursor = cursor
    js.cursor(cursor)
  end,
  get_cursor = function()
    return win.cursor
  end,
  set_window_icon = function(path)
    win.icon = path
    js.icon(path)
  end,
  get_window_icon = function()
    return win.icon
  end,
  show_debug_info = function() end,
  on_init = function(callback)
    init_callback = callback
  end,
  quit = function()
    js.quit()
  end,
}

sucata.audio = {
  play = function(props)
    if type(props) ~= "table" or type(props.sound) ~= "string" then
      error("play: expects a table with a sound path", 2)
    end
    return js.audio_play(props.sound, props.volume or 1, props.pitch or 1, props.group or "default", props.loop == true)
  end,
  stop = function(id)
    js.audio_stop(id)
  end,
  pause = function(id)
    js.audio_pause(id)
  end,
  unpause = function(id)
    js.audio_unpause(id)
  end,
  get_volume = function(id)
    return js.audio_get(id, "volume")
  end,
  set_volume = function(id, value)
    js.audio_set(id, "volume", value)
  end,
  get_pitch = function(id)
    return js.audio_get(id, "pitch")
  end,
  set_pitch = function(id, value)
    js.audio_set(id, "pitch", value)
  end,
  get_group_volume = function(group)
    return js.audio_group_get(group, "volume")
  end,
  set_group_volume = function(group, value)
    js.audio_group_set(group, "volume", value)
  end,
  get_group_pitch = function(group)
    return js.audio_group_get(group, "pitch")
  end,
  set_group_pitch = function(group, value)
    js.audio_group_set(group, "pitch", value)
  end,
}

local function check_path(path, fn)
  if type(path) ~= "string" then
    error(fn .. ": path must be a string", 3)
  end
  if not path:find("^%a+://") then
    unsupported("sucata.filesystem with paths outside src://, build:// and data://", 4)
    return false
  end
  return true
end

sucata.filesystem = {
  exists = function(path)
    return check_path(path, "exists") and js.fs_exists(path) or false
  end,
  read_file = function(path)
    if not check_path(path, "read_file") then
      return nil
    end
    return js.fs_read(path)
  end,
  write = function(path, content)
    if not check_path(path, "write") then
      return false
    end
    return js.fs_write(path, tostring(content))
  end,
  remove = function(path)
    if check_path(path, "remove") then
      js.fs_remove(path)
    end
  end,
  rename = function(old_path, new_path)
    if check_path(old_path, "rename") and check_path(new_path, "rename") then
      js.fs_rename(old_path, new_path)
    end
  end,
  mkdir = function(path)
    if check_path(path, "mkdir") then
      js.fs_mkdir(path)
    end
  end,
  read_dir = function(path)
    if not check_path(path, "read_dir") then
      return nil
    end
    local listing = js.fs_list(path)
    if listing == nil then
      return nil
    end
    local names = {}
    for name in listing:gmatch("[^\\n]+") do
      names[#names + 1] = name
    end
    return names
  end,
  open_dialog = function()
    unsupported("sucata.filesystem.open_dialog")
    return nil
  end,
}

sucata.system = {
  execute = function()
    unsupported("sucata.system.execute")
    return -1, "", "sucata.system is not supported on the web"
  end,
}

sucata.ui = setmetatable({}, {
  __index = function(t, name)
    local fn = function(props)
      unsupported("sucata.ui", 3)
      if name == "draw_slider" then
        return false, type(props) == "table" and props.value or 0
      elseif name == "draw_textbox" then
        return false, false, type(props) == "table" and props.text or ""
      elseif name == "draw_checkbox" then
        return false, false
      end
      return false
    end
    rawset(t, name, fn)
    return fn
  end,
})

package.preload.ffi = function()
  unsupported("LuaJIT FFI (require \\"ffi\\")", 4)
  return setmetatable({}, {
    __index = function(_, field)
      error("ffi." .. tostring(field) .. " is not available on the web", 2)
    end,
  })
end

package.preload["sucata.devtools"] = function()
  unsupported("sucata.devtools", 4)
  local noop = function() end
  return {
    name = "sucata.devtools",
    open = noop,
    close = noop,
    toggle = noop,
    is_open = function()
      return false
    end,
    pause = noop,
    resume = noop,
    step = noop,
  }
end

table.insert(package.searchers, 2, function(name)
  local base = name:gsub("%.", "/")
  local addon, rest = base:match("^([^/]+)/?(.*)$")
  local candidates = { base .. ".lua", base .. "/init.lua" }
  if rest == "" then
    candidates[3] = "addon://" .. addon .. "/init.lua"
    candidates[4] = "addon://" .. addon .. "/" .. addon .. ".lua"
  else
    candidates[3] = "addon://" .. addon .. "/" .. rest .. ".lua"
    candidates[4] = "addon://" .. addon .. "/" .. rest .. "/init.lua"
  end
  for _, path in ipairs(candidates) do
    local source = js.read(path)
    if source then
      local chunk, err = load(source, "@" .. path)
      if not chunk then
        error(err, 0)
      end
      return chunk, path
    end
  end
  return "\\n\\tno file '" .. base .. ".lua' in the game archive"
end)

for _, name in ipairs({ "scene", "events", "time", "math", "input", "gamepad" }) do
  local source = js.runtime_source(name)
  package.preload["sucata." .. name] = assert(load(source, "=sucata/" .. name))
end

local function process_hoverables()
  if #hoverables == 0 then
    hover = nil
    return
  end
  local mx, my = M.x, M.y
  if C.rotation ~= 0 then
    local cos_r, sin_r = math.cos(-C.rotation), math.sin(-C.rotation)
    mx, my = mx * cos_r - my * sin_r, mx * sin_r + my * cos_r
  end
  local wx = (mx + C.position[0]) / C.zoom
  local wy = (my + C.position[1]) / C.zoom
  local best, best_z = nil, nil
  for i = 1, #hoverables do
    local h = hoverables[i]
    local px = h.fixed and M.x or wx
    local py = h.fixed and M.y or wy
    if px >= h.x and px <= h.x + h.w and py >= h.y and py <= h.y + h.h then
      if best == nil or h.z > best_z then
        best, best_z = h.id, h.z
      end
    end
    hoverables[i] = nil
  end
  hover = best
end

local function clear_flags(t)
  for k in pairs(t) do
    t[k] = nil
  end
end

local function clear_input()
  clear_flags(I.keys_pressed)
  clear_flags(I.keys_released)
  clear_flags(I.btn_pressed)
  clear_flags(I.btn_released)
  I.mouse_delta[0], I.mouse_delta[1] = 0, 0
  I.scroll[0], I.scroll[1] = 0, 0
  I.last_char = 0
  for slot = 0, MAX_GAMEPADS - 1 do
    clear_flags(pads[slot].pressed)
    clear_flags(pads[slot].released)
  end
end

function __sucata_key(name, down)
  local code = keys[name]
  if not code then
    return
  end
  if down then
    if not I.keys_down[code] then
      I.keys_pressed[code] = true
    end
    I.keys_down[code] = true
  else
    if I.keys_down[code] then
      I.keys_released[code] = true
    end
    I.keys_down[code] = nil
  end
end

function __sucata_button(index, down)
  if down then
    if not I.btn_down[index] then
      I.btn_pressed[index] = true
    end
    I.btn_down[index] = true
  else
    if I.btn_down[index] then
      I.btn_released[index] = true
    end
    I.btn_down[index] = nil
  end
end

function __sucata_mouse(x, y)
  I.mouse_delta[0] = I.mouse_delta[0] + (x - M.x)
  I.mouse_delta[1] = I.mouse_delta[1] + (y - M.y)
  M.x, M.y = x, y
  I.mouse_pos[0], I.mouse_pos[1] = x, y
end

function __sucata_scroll(dx, dy)
  I.scroll[0] = I.scroll[0] + dx
  I.scroll[1] = I.scroll[1] + dy
end

function __sucata_char(code)
  I.last_char = code
end

function __sucata_pad(slot, connected, mask, a0, a1, a2, a3, a4, a5)
  local pad = pads[slot]
  if not pad then
    return
  end
  pad.connected = connected
  if connected == 0 then
    clear_flags(pad.held)
    pad.mask = 0
    return
  end
  local previous = pad.mask
  for i = 0, 14 do
    local bitv = 1 << i
    local now = mask & bitv ~= 0
    local before = previous & bitv ~= 0
    pad.held[i] = now or nil
    if now and not before then
      pad.pressed[i] = true
    elseif before and not now then
      pad.released[i] = true
    end
  end
  pad.mask = mask
  local axes = pad.axes
  axes[0], axes[1], axes[2], axes[3], axes[4], axes[5] = a0, a1, a2, a3, a4, a5
end

local PHASES = { "init", "tick", "draw", "late", "free" }
local LAZY = { scene = "sucata.scene", events = "sucata.events", time = "sucata.time", math = "sucata.math",
  input = "sucata.input", gamepad = "sucata.gamepad", devtools = "sucata.devtools" }
local SHORT = {}
for short, module in pairs(LAZY) do
  SHORT[module] = short
end

local units = {}
local registered = {}
local lists = {}
for _, phase in ipairs(PHASES) do
  lists[phase] = {}
end
local next_seq = 0

local function rebuild()
  table.sort(units, function(a, b)
    if a.order ~= b.order then
      return a.order < b.order
    end
    return a.seq < b.seq
  end)
  for _, phase in ipairs(PHASES) do
    local fns = {}
    for i = 1, #units do
      local fn = units[i].addon[phase]
      if type(fn) == "function" then
        fns[#fns + 1] = { fn = fn, name = units[i].name, unit = units[i].addon }
      end
    end
    lists[phase] = fns
  end
end

local booted = false
local init_started = false
local inited = {}

local function call_init(entry)
  if inited[entry.unit] then
    return false
  end
  inited[entry.unit] = true
  local ok, err = xpcall(entry.fn, traceback, T.delta)
  if not ok then
    runtime.report("[" .. entry.name .. "][init]", err)
  end
  return true
end

local function load_module(name)
  local module = require(name)
  local short = SHORT[name]
  if short then
    rawset(sucata, short, module)
  end
  return module
end

local function use(addon, name)
  if type(addon) == "string" then
    name = name or addon
    addon = load_module(addon)
  end
  if type(addon) ~= "table" then
    error("sucata.use expects an addon table or module name", 2)
  end
  local unit_table = rawget(addon, "_addon") or addon
  if registered[unit_table] then
    return addon
  end
  registered[unit_table] = true
  next_seq = next_seq + 1
  local unit_name = name or unit_table.name or "addon"
  units[#units + 1] = {
    addon = unit_table,
    order = unit_table.order or 0,
    seq = next_seq,
    name = unit_name,
  }
  if booted then
    rebuild()
  end
  if init_started and type(unit_table.init) == "function" then
    call_init({ fn = unit_table.init, name = unit_name, unit = unit_table })
  end
  return addon
end

sucata.use = use

setmetatable(sucata, {
  __index = function(t, key)
    local module = LAZY[key]
    if module then
      local loaded = load_module(module)
      use(loaded, module)
      return loaded
    end
  end,
})

local function init_runner()
  init_started = true
  local fns = lists.init
  for i = 1, #fns do
    call_init(fns[i])
  end
end

local function runner(phase)
  if phase == "init" then
    return init_runner
  end
  local where = "[" .. phase .. "]"
  return function()
    local fns = lists[phase]
    local dt = T.delta
    for i = 1, #fns do
      local entry = fns[i]
      local ok, err = xpcall(entry.fn, traceback, dt)
      if not ok then
        runtime.report("[" .. entry.name .. "]" .. where, err)
      end
    end
  end
end

local MAX_RELOADS = 10
local reloads = {}
local reload_callbacks = {}
runtime.reloads = reloads
runtime.rebuild = rebuild

function sucata.on_reload(callback)
  if type(callback) ~= "function" then
    error("on_reload: callback must be a function", 2)
  end
  reload_callbacks[#reload_callbacks + 1] = callback
  return callback
end

function sucata.off_reload(callback)
  for i = #reload_callbacks, 1, -1 do
    if reload_callbacks[i] == callback then
      table.remove(reload_callbacks, i)
    end
  end
end

local function module_name_of(path)
  local relative = path:match("^src://(.+)%.lua$")
  if not relative then
    local addon, rest = path:match("^addon://([^/]+)/(.+)%.lua$")
    if not addon then
      return nil
    end
    if rest == "init" or rest == addon then
      return addon
    end
    relative = addon .. "/" .. rest
  end
  relative = relative:gsub("/init$", "")
  return (relative:gsub("/", "."))
end

local function patch_table(old, new, seen)
  if seen[old] then
    return
  end
  seen[old] = true
  for key, value in pairs(new) do
    local current = rawget(old, key)
    if type(current) == "table" and type(value) == "table" and current ~= value then
      patch_table(current, value, seen)
    else
      rawset(old, key, value)
    end
  end
  for key, current in pairs(old) do
    if rawget(new, key) == nil and type(current) == "function" then
      rawset(old, key, nil)
    end
  end
end

local function drop_handlers(path)
  local events = package.loaded["sucata.events"]
  if type(events) == "table" and type(events._drop_source) == "function" then
    return events._drop_source("@" .. path)
  end
end

local function restore_handlers(removed)
  local events = package.loaded["sucata.events"]
  if removed and type(events) == "table" and type(events._restore) == "function" then
    events._restore(removed)
  end
end

local function reload_module(name, path)
  local old = package.loaded[name]
  package.loaded[name] = nil
  local removed = drop_handlers(path)
  local ok, result = xpcall(require, traceback, name)
  if not ok then
    package.loaded[name] = old
    restore_handlers(removed)
    return false, result
  end
  if type(old) == "table" and type(result) == "table" and old ~= result then
    patch_table(old, result, {})
    package.loaded[name] = old
  end
  return true
end

local function reload_main(path)
  local file = path
  if path:find("://", 1, true) and resolve_path then
    file = resolve_path(path)
  end
  local chunk, load_err = loadfile(file)
  if not chunk then
    return false, load_err
  end
  local removed = drop_handlers(path)
  local ok, result = xpcall(chunk, traceback)
  if not ok then
    restore_handlers(removed)
    return false, result
  end
  if type(result) ~= "table" then
    return true
  end
  local unit = rawget(result, "_addon") or result
  for i = 1, #units do
    if units[i].name == "root" then
      if units[i].addon ~= unit then
        patch_table(units[i].addon, unit, {})
      end
      return true
    end
  end
  use(result, "root")
  return true
end

local function record_reload(path, status)
  reloads[#reloads + 1] = { path = path, status = status }
  if #reloads > MAX_RELOADS then
    table.remove(reloads, 1)
  end
end

sucata._reload = function(path)
  local name = module_name_of(path)
  local status = "asset"
  local main = rawget(sucata, "_main")

  if main ~= nil and path == main then
    local ok, err = reload_main(path)
    if ok then
      status = "ok"
      rebuild()
      local scene = package.loaded["sucata.scene"]
      if type(scene) == "table" and type(scene._refresh) == "function" then
        scene._refresh()
      end
    else
      status = "error"
      runtime.report("[reload][" .. path .. "]", err)
    end
  elseif name == "manifest" or (name == nil and path:sub(-4) == ".lua") then
    status = "restart"
    report_error("[reload] " .. path .. " changed, restart the game to apply it")
  elseif name and package.loaded[name] ~= nil then
    local ok, err = reload_module(name, path)
    if ok then
      status = "ok"
      rebuild()
      local scene = package.loaded["sucata.scene"]
      if type(scene) == "table" and type(scene._refresh) == "function" then
        scene._refresh()
      end
    else
      status = "error"
      runtime.report("[reload][" .. path .. "]", err)
    end
  end

  record_reload(path, status)

  for i = 1, #reload_callbacks do
    local ok, err = xpcall(reload_callbacks[i], traceback, path)
    if not ok then
      runtime.report("[on_reload]", err)
    end
  end
end

sucata._boot = function(root)
  if type(root) == "table" then
    use(root, "root")
  end
  if sucata.debug then
    local ok, err = pcall(function()
      use(load_module("sucata.devtools"), "sucata.devtools")
    end)
    if not ok then
      runtime.report("[sucata.devtools]", err)
    end
  end
  booted = true
  rebuild()
  local phases = {}
  for _, phase in ipairs(PHASES) do
    phases[phase] = runner(phase)
  end
  return phases
end

local phases = nil

local WINDOW_FIELDS = {
  title = function(v)
    sucata.window.set_window_title(v)
  end,
  vsync = function(v)
    sucata.window.set_vsync(flag(v))
  end,
  max_fps = function(v)
    sucata.window.set_max_fps(v)
  end,
  keep_aspect = function(v)
    sucata.window.set_keep_aspect(v)
  end,
  fullscreen = function(v)
    win.fullscreen = v == true
  end,
  mouse_visible = function(v)
    sucata.window.set_mouse_visible(v)
  end,
  mouse_lock = function(v)
    win.mouse_lock = v == true
  end,
}

local function apply_manifest()
  local source = js.read("manifest.lua")
  if not source then
    return
  end
  local chunk, err = load(source, "@manifest.lua", "t", {})
  if not chunk then
    report_error("Failed to load manifest.lua: " .. tostring(err))
    return
  end
  local ok, manifest = pcall(chunk)
  if not ok or type(manifest) ~= "table" then
    report_error("Failed to run manifest.lua: " .. tostring(manifest))
    return
  end
  if type(manifest.icon) == "string" then
    sucata.window.set_window_icon(manifest.icon)
  end
  local window = type(manifest.window) == "table" and manifest.window or {}
  if window.title == nil and type(manifest.name) == "string" then
    sucata.window.set_window_title(manifest.name)
  end
  if type(window.width) == "number" or type(window.height) == "number" then
    sucata.window.set_window_size(window.width or win.width, window.height or win.height)
  end
  for key, apply in pairs(WINDOW_FIELDS) do
    if window[key] ~= nil then
      apply(window[key])
    end
  end
  if window.high_dpi == false then
    unsupported("window.high_dpi = false", 2)
  end
end

function __sucata_start()
  apply_manifest()

  local source = js.read("main.lua")
  if not source then
    report_error("main.lua was not found in the game archive")
    return false
  end
  local chunk, err = load(source, "@main.lua")
  if not chunk then
    report_error(tostring(err))
    return false
  end
  local ok, root = xpcall(chunk, traceback)
  if not ok then
    runtime.report("[main.lua]", root)
    root = nil
  end
  phases = sucata._boot(type(root) == "table" and root or nil)
  phases.init()
  return true
end

function __sucata_frame(dt, fps, width, height)
  T.raw_delta = dt
  T.delta = dt * T.time_scale
  T.fps = fps
  screen.width, screen.height = width, height

  if init_callback then
    local callback = init_callback
    init_callback = nil
    local ok, err = xpcall(callback, traceback)
    if not ok then
      runtime.report("[on_init]", err)
    end
  end

  phases.tick()
  process_hoverables()
  js.begin_draw(C.position[0], C.position[1], C.zoom, C.rotation)
  phases.draw()
  clear_input()
  phases.late()
end
`,Vt={scene:`local runtime = sucata._runtime
local traceback = runtime.traceback
local report = runtime.report

local scene = {}

local list = {}
local globals = {}
local global_by_key = {}
local by_id = {}
local doomed = {}
local tags = {}
local next_id = 0
local started = false

local EMPTY = {}

local function entity_id(value)
  local kind = type(value)
  if kind == "table" then
    return value.id or 0
  end
  if kind == "number" then
    return value
  end
  return 0
end

local function live(id)
  local rec = by_id[id]
  if rec and not rec.destroyed then
    return rec
  end
  return nil
end

local function copy_state(source, id)
  local state = {}
  if type(source) == "table" then
    for k, v in pairs(source) do
      state[k] = v
    end
    local mt = getmetatable(source)
    if mt then
      setmetatable(state, mt)
    end
  end
  state.id = id
  return state
end

local function collect(behaviours, phase)
  local fns
  for i = 1, #behaviours do
    local fn = behaviours[i][phase]
    if type(fn) == "function" then
      fns = fns or {}
      fns[#fns + 1] = fn
    end
  end
  return fns or EMPTY
end

local KIND = {}
local kinds = setmetatable({}, { __mode = "k" })
local empty_kind = { behaviours = EMPTY, ticks = EMPTY, draws = EMPTY }

local function kind_of(source)
  if type(source) ~= "table" then
    return empty_kind
  end
  local node = kinds
  local n = table.maxn(source)
  local count = 0
  for i = 1, n do
    local b = source[i]
    if type(b) == "table" then
      count = count + 1
      local child = node[b]
      if not child then
        child = setmetatable({}, { __mode = "k" })
        node[b] = child
      end
      node = child
    end
  end
  if count == 0 then
    return empty_kind
  end
  local kind = node[KIND]
  if kind then
    return kind
  end
  local behaviours = {}
  for i = 1, n do
    local b = source[i]
    if type(b) == "table" then
      behaviours[#behaviours + 1] = b
    end
  end
  kind = {
    behaviours = behaviours,
    ticks = collect(behaviours, "tick"),
    draws = collect(behaviours, "draw"),
  }
  node[KIND] = kind
  return kind
end

local function make_record(def)
  if type(def) ~= "table" then
    error("spawn: entity must be a table", 3)
  end
  next_id = next_id + 1
  local kind = kind_of(def.behaviours)
  return {
    id = next_id,
    state = copy_state(def.state, next_id),
    kind = kind,
    ticks = kind.ticks,
    draws = kind.draws,
    initiated = false,
    destroyed = false,
    index = 0,
  }
end

local function call_each(rec, phase)
  local behaviours = rec.kind.behaviours
  local state = rec.state
  for i = 1, #behaviours do
    local fn = behaviours[i][phase]
    if type(fn) == "function" then
      local ok, err = xpcall(fn, traceback, state)
      if not ok then
        report("[entity #" .. rec.id .. "][" .. phase .. "]", err)
      end
    end
  end
end

local function init_record(rec)
  if rec.initiated then
    return
  end
  rec.initiated = true
  call_each(rec, "init")
end

local function remove_tags(rec)
  local own = rec.tags
  if not own then
    return
  end
  for tag in pairs(own) do
    local ids = tags[tag]
    if ids then
      for i = #ids, 1, -1 do
        if ids[i] == rec.id then
          table.remove(ids, i)
        end
      end
      if #ids == 0 then
        tags[tag] = nil
      end
    end
  end
  rec.tags = nil
end

local function free_record(rec)
  call_each(rec, "free")
  local events = package.loaded["sucata.events"]
  if type(events) == "table" then
    events._remove_owner(rec.id)
  end
  remove_tags(rec)
  by_id[rec.id] = nil
end

local function remove_from_list(rec)
  local index = rec.index
  if list[index] ~= rec then
    return false
  end
  local last = #list
  local moved = list[last]
  list[index] = moved
  moved.index = index
  list[last] = nil
  return true
end

local function remove_global(rec)
  for i = 1, #globals do
    if globals[i] == rec then
      table.remove(globals, i)
      for j = i, #globals do
        globals[j].index = j
      end
      break
    end
  end
  if rec.global_key and global_by_key[rec.global_key] == rec then
    global_by_key[rec.global_key] = nil
  end
  free_record(rec)
end

local function queue_destroy(rec)
  rec.destroyed = true
  doomed[#doomed + 1] = rec
end

function scene.spawn(def)
  local rec = make_record(def)
  by_id[rec.id] = rec
  local index = #list + 1
  rec.index = index
  list[index] = rec
  if started then
    init_record(rec)
  end
  return rec.id
end

function scene.spawns(defs)
  if type(defs) ~= "table" then
    error("spawns: expects a list of entities", 2)
  end
  local ids = {}
  for i = 1, #defs do
    if type(defs[i]) == "table" then
      ids[i] = scene.spawn(defs[i])
    end
  end
  return ids
end

function scene.find_by_id(id)
  local rec = live(id)
  return rec and rec.state or nil
end

function scene.destroy(entity)
  local rec = live(entity_id(entity))
  if not rec then
    return false
  end
  queue_destroy(rec)
  return true
end

function scene.destroys(entities)
  if type(entities) ~= "table" then
    error("destroys: expects a list of entities", 2)
  end
  local missing = {}
  for i = 1, #entities do
    local id = entity_id(entities[i])
    local rec = live(id)
    if rec then
      queue_destroy(rec)
    else
      missing[i] = id
    end
  end
  return missing
end

function scene.add_tag(entity, tag)
  local rec = live(entity_id(entity))
  if not rec then
    return false
  end
  local own = rec.tags
  if not own then
    own = {}
    rec.tags = own
  end
  if own[tag] then
    return true
  end
  own[tag] = true
  local ids = tags[tag]
  if not ids then
    ids = {}
    tags[tag] = ids
  end
  ids[#ids + 1] = rec.id
  return true
end

function scene.remove_tag(entity, tag)
  local rec = live(entity_id(entity))
  if not rec then
    return false
  end
  if rec.tags and rec.tags[tag] then
    rec.tags[tag] = nil
    local ids = tags[tag]
    if ids then
      for i = #ids, 1, -1 do
        if ids[i] == rec.id then
          table.remove(ids, i)
        end
      end
      if #ids == 0 then
        tags[tag] = nil
      end
    end
  end
  return true
end

function scene.has_tag(entity, tag)
  local rec = live(entity_id(entity))
  return rec ~= nil and rec.tags ~= nil and rec.tags[tag] == true
end

function scene.get_entities_by_tag(tag)
  local ids = tags[tag]
  local result = {}
  if ids then
    for i = 1, #ids do
      result[i] = ids[i]
    end
  end
  return result
end

function scene.get_entities()
  local result = {}
  for i = 1, #list do
    result[i] = list[i].id
  end
  return result
end

function scene.count()
  return #list
end

function scene.clear_entities()
  if not started then
    for i = #list, 1, -1 do
      local rec = list[i]
      list[i] = nil
      free_record(rec)
    end
    return
  end
  for i = 1, #list do
    local rec = list[i]
    if not rec.destroyed then
      queue_destroy(rec)
    end
  end
end

function scene.load_global(key, def)
  if type(key) ~= "string" then
    error("load_global: key must be a string", 2)
  end
  local old = global_by_key[key]
  if old then
    remove_global(old)
  end
  local rec = make_record(def)
  rec.global_key = key
  by_id[rec.id] = rec
  global_by_key[key] = rec
  globals[#globals + 1] = rec
  rec.index = #globals
  if started then
    init_record(rec)
  end
  return rec.id
end

function scene.get_global(key)
  local rec = global_by_key[key]
  return rec and rec.state or nil
end

function scene.unload_global(key)
  local rec = global_by_key[key]
  if rec then
    remove_global(rec)
  end
end

function scene._refresh()
  kinds = setmetatable({}, { __mode = "k" })
  local function refresh(arr)
    for i = 1, #arr do
      local rec = arr[i]
      if rec then
        local kind = kind_of(rec.kind.behaviours)
        rec.kind = kind
        rec.ticks = kind.ticks
        rec.draws = kind.draws
      end
    end
  end
  refresh(list)
  refresh(globals)
end

local stage, pos, current = 1, 0, nil

local function tick_range(arr, from, dt)
  for i = from, 1, -1 do
    pos = i
    local rec = arr[i]
    if rec and rec.initiated and not rec.destroyed then
      current = rec
      local fns = rec.ticks
      local state = rec.state
      for j = 1, #fns do
        fns[j](state, dt)
      end
    end
  end
end

local function tick_body(dt)
  if stage == 1 then
    tick_range(globals, pos, dt)
    stage = 2
    pos = #list
  end
  tick_range(list, pos, dt)
end

local function draw_range(arr, from)
  for i = from, #arr do
    pos = i
    local rec = arr[i]
    if rec and rec.initiated and not rec.destroyed then
      current = rec
      local fns = rec.draws
      local state = rec.state
      for j = 1, #fns do
        fns[j](state)
      end
    end
  end
end

local function draw_body()
  if stage == 1 then
    draw_range(globals, pos)
    stage = 2
    pos = 1
  end
  draw_range(list, pos)
end

local function fail(phase, err)
  local id = current and current.id or "?"
  report("[entity #" .. id .. "][" .. phase .. "]", err)
end

local addon = { order = 100, name = "sucata.scene" }

function addon.init()
  started = true
  for i = 1, #globals do
    init_record(globals[i])
  end
  for i = 1, #list do
    init_record(list[i])
  end
end

function addon.tick(dt)
  stage, pos, current = 1, #globals, nil
  while true do
    local ok, err = xpcall(tick_body, traceback, dt)
    if ok then
      break
    end
    fail("tick", err)
    pos = pos - 1
  end
  current = nil
end

function addon.draw()
  stage, pos, current = 1, 1, nil
  while true do
    local ok, err = xpcall(draw_body, traceback)
    if ok then
      break
    end
    fail("draw", err)
    pos = pos + 1
  end
  current = nil
end

function addon.late()
  if #doomed > 0 then
    local queue = doomed
    doomed = {}
    for i = 1, #queue do
      local rec = queue[i]
      if rec.global_key then
        if by_id[rec.id] then
          remove_global(rec)
        end
      elseif remove_from_list(rec) then
        free_record(rec)
      end
    end
  end
end

function addon.free()
  for i = #list, 1, -1 do
    local rec = list[i]
    list[i] = nil
    free_record(rec)
  end
  for i = #globals, 1, -1 do
    local rec = globals[i]
    globals[i] = nil
    free_record(rec)
  end
  global_by_key = {}
  doomed = {}
  started = false
end

scene._addon = addon

return scene
`,events:`local runtime = sucata._runtime
local traceback = runtime.traceback
local getinfo = debug and debug.getinfo

local events = {}
local handlers = {}

local function owner_id(owner)
  if type(owner) == "table" then
    return owner.id or 0
  end
  if type(owner) == "number" then
    return owner
  end
  error("events: owner must be an entity state or an id", 3)
end

function events.on(owner, name, fn)
  local id = owner_id(owner)
  if type(name) ~= "string" then
    error("on: event name must be a string", 2)
  end
  if type(fn) ~= "function" then
    error("on: handler must be a function", 2)
  end
  local list = handlers[name]
  if not list then
    list = {}
    handlers[name] = list
  end
  local info = getinfo and getinfo(2, "S")
  local source = info and info.what == "main" and info.source or nil
  list[#list + 1] = { owner = id, fn = fn, source = source }
end

function events._drop_source(source)
  local removed = {}
  for key, list in pairs(handlers) do
    local j = 0
    for i = 1, #list do
      local handler = list[i]
      if handler.source == source then
        removed[#removed + 1] = { name = key, handler = handler }
      else
        j = j + 1
        list[j] = handler
      end
    end
    for i = #list, j + 1, -1 do
      list[i] = nil
    end
    if j == 0 then
      handlers[key] = nil
    end
  end
  return removed
end

function events._restore(removed)
  for i = 1, #removed do
    local entry = removed[i]
    local list = handlers[entry.name]
    if not list then
      list = {}
      handlers[entry.name] = list
    end
    list[#list + 1] = entry.handler
  end
end

function events.off(owner, name)
  local id = owner_id(owner)
  local function filter(key, list)
    local j = 0
    for i = 1, #list do
      local handler = list[i]
      if handler.owner ~= id then
        j = j + 1
        list[j] = handler
      end
    end
    for i = #list, j + 1, -1 do
      list[i] = nil
    end
    if j == 0 then
      handlers[key] = nil
    end
  end
  if name ~= nil then
    local list = handlers[name]
    if list then
      filter(name, list)
    end
    return
  end
  for key, list in pairs(handlers) do
    filter(key, list)
  end
end

function events.emit(name, data)
  if type(name) ~= "string" then
    error("emit: event name must be a string", 2)
  end
  local list = handlers[name]
  if not list then
    return
  end
  local n = #list
  local snapshot = {}
  for i = 1, n do
    snapshot[i] = list[i]
  end
  for i = 1, n do
    local handler = snapshot[i]
    local ok, err = xpcall(handler.fn, traceback, data)
    if not ok then
      runtime.report("[event " .. name .. "]", err)
    end
  end
end

events._remove_owner = function(id)
  events.off(id)
end

return events
`,time:`local runtime = sucata._runtime
local traceback = runtime.traceback
local T = runtime.api.time

local time = {}

local timers = {}
local order = {}
local next_id = 0

function time.get_delta()
  return T.delta
end

function time.get_raw_delta()
  return T.raw_delta
end

function time.get_fps()
  return T.fps
end

function time.get_time_scale()
  return T.time_scale
end

function time.set_time_scale(scale)
  if type(scale) ~= "number" then
    error("set_time_scale: scale must be a number", 2)
  end
  T.time_scale = scale
  T.delta = T.raw_delta * scale
end

function time.create_timer(callback, options)
  if type(callback) ~= "function" then
    error("create_timer: callback must be a function", 2)
  end
  local duration, auto_start, one_shot, loop = 1, true, true, false
  if type(options) == "number" then
    duration = options
  elseif type(options) == "table" then
    duration = options.time or 1
    if options.auto_start ~= nil then auto_start = options.auto_start end
    if options.one_shot ~= nil then one_shot = options.one_shot end
    if options.loop ~= nil then loop = options.loop end
  else
    error("create_timer: second argument must be a table or a number", 2)
  end
  next_id = next_id + 1
  timers[next_id] = {
    callback = callback,
    time = duration,
    left = duration,
    running = auto_start,
    one_shot = one_shot,
    loop = loop,
  }
  order[#order + 1] = next_id
  return next_id
end

function time.pause_timer(id)
  local timer = timers[id]
  if timer then
    timer.running = false
  end
end

function time.resume_timer(id)
  local timer = timers[id]
  if timer then
    timer.running = true
  end
end

function time.stop_timer(id)
  timers[id] = nil
end

local addon = { order = -1000, name = "sucata.time" }

function addon.tick()
  local dt = T.raw_delta
  local n = #order
  for i = 1, n do
    local id = order[i]
    local timer = timers[id]
    if timer and timer.running then
      timer.left = timer.left - dt
      if timer.left <= 0 then
        local ok, err = xpcall(timer.callback, traceback)
        if not ok then
          runtime.report("[timer #" .. id .. "]", err)
        end
        if timer.loop then
          timer.left = timer.time
        elseif timer.one_shot then
          if timers[id] == timer then
            timers[id] = nil
          end
        else
          timer.running = false
        end
      end
    end
  end
  local j = 0
  for i = 1, #order do
    local id = order[i]
    if timers[id] then
      j = j + 1
      order[j] = id
    end
  end
  for i = #order, j + 1, -1 do
    order[i] = nil
  end
end

function addon.free()
  timers = {}
  order = {}
end

time._addon = addon

return time
`,math:`local runtime = sucata._runtime
local screen = runtime.api.screen

local sqrt, floor, abs, min, max = math.sqrt, math.floor, math.abs, math.min, math.max

local smath = {}

function smath.clamp(value, low, high)
  if value < low then
    return low
  end
  if value > high then
    return high
  end
  return value
end

function smath.lerp(a, b, t)
  return a + (b - a) * t
end

function smath.distance(a, b)
  local dx = (b.x or 0) - (a.x or 0)
  local dy = (b.y or 0) - (a.y or 0)
  return sqrt(dx * dx + dy * dy)
end

function smath.move_towards(x, target, step)
  local difference = target - x
  if abs(difference) <= step then
    return target
  end
  if difference > 0 then
    return min(x + step, target)
  end
  return max(x - step, target)
end

local function normalize_rest(length, v, ...)
  if v == nil then
    return
  end
  return v / length, normalize_rest(length, ...)
end

local function zeros(v, ...)
  if v == nil then
    return
  end
  return 0, zeros(...)
end

function smath.normalize(...)
  local sum = 0
  for i = 1, select("#", ...) do
    local v = select(i, ...)
    if type(v) ~= "number" then
      error("normalize: all arguments must be numbers", 2)
    end
    sum = sum + v * v
  end
  local length = sqrt(sum)
  if length == 0 then
    return zeros(...)
  end
  return normalize_rest(length, ...)
end

function smath.overlapping(a, b)
  local left1, top1 = a.x or 0, a.y or 0
  local right1, bottom1 = left1 + (a.width or 1), top1 + (a.height or 1)
  local left2, top2 = b.x or 0, b.y or 0
  local right2, bottom2 = left2 + (b.width or 1), top2 + (b.height or 1)
  if right1 <= left2 or right2 <= left1 or bottom1 <= top2 or bottom2 <= top1 then
    return false, nil
  end
  local left, right = max(left1, left2), min(right1, right2)
  local top, bottom = max(top1, top2), min(bottom1, bottom2)
  return true, { x = left, y = top, width = right - left, height = bottom - top }
end

function smath.screen_relative(rect)
  local left, top = rect.left or 0, rect.top or 0
  local right, bottom = rect.right or 0, rect.bottom or 0
  local w, h = screen.width, screen.height
  return left * w, top * h, (right - left) * w, (bottom - top) * h
end

function smath.smooth_index(a, b, c)
  c = floor(c)
  local v = floor(a / b)
  if c > 0 then
    while v > c do
      v = v - c
    end
  end
  return v
end

return smath
`,input:`local runtime = sucata._runtime
local api = runtime.api
local I = api.input
local M = api.mouse
local C = api.camera
local c_is_hover = api.is_hover

local keys = sucata._keys
local MOUSE = sucata._mouse_offset
local lower = string.lower

local input = {}

local function resolve(name)
  if type(name) ~= "string" then
    error("input functions expect all arguments to be strings", 3)
  end
  local code = keys[lower(name)]
  if code == nil then
    code = false
  end
  keys[name] = code
  return code
end

local function make_check(key_states, button_states)
  local function check(name, ...)
    local code = keys[name]
    if code == nil then
      code = resolve(name)
    end
    if code then
      if code < MOUSE then
        if key_states[code] then
          return true
        end
      elseif button_states[code - MOUSE] then
        return true
      end
    end
    if (...) ~= nil then
      return check(...)
    end
    return false
  end
  return check
end

input.is_held = make_check(I.keys_down, I.btn_down)
input.is_pressed = make_check(I.keys_pressed, I.btn_pressed)
input.is_released = make_check(I.keys_released, I.btn_released)

function input.get_mouse_position()
  return M.x, M.y
end

function input.get_relative_mouse_position()
  local zoom = C.zoom
  return (M.x + C.position[0]) / zoom, (M.y + C.position[1]) / zoom
end

function input.get_mouse_scroll()
  return I.scroll[0], I.scroll[1]
end

function input.get_key()
  return I.last_char
end

function input.is_hover(id, x, y, w, h, z, fixed)
  if type(id) ~= "string" then
    error("is_hover: id must be a string", 2)
  end
  return c_is_hover(id, #id, x or 0, y or 0, w or 0, h or 0, z or 0, fixed and 1 or 0) ~= 0
end

return input
`,gamepad:`local runtime = sucata._runtime
local pads = runtime.api.gamepads
local MAX = sucata._max_gamepads
local buttons = sucata._gamepad_buttons
local axes = sucata._gamepad_axes
local gamepad_name = sucata._gamepad_name
local rumble = sucata._gamepad_rumble
local can_rumble = sucata._gamepad_can_rumble
local lower = string.lower

local gamepad = {}

local function lookup(map, name, fn)
  local index = map[name]
  if index ~= nil then
    return index
  end
  if type(name) ~= "string" then
    error(fn .. ": name must be a string", 3)
  end
  index = map[lower(name)]
  if index == nil then
    index = false
  end
  map[name] = index
  return index
end

local function make_check(field, fn)
  return function(name, slot)
    local index = lookup(buttons, name, fn)
    if slot ~= nil then
      if slot < 0 or slot >= MAX then
        return false, -1
      end
      local pad = pads[slot]
      if pad.connected == 0 or not index then
        return false, -1
      end
      return pad[field][index], slot
    end
    if not index then
      return false, -1
    end
    for i = 0, MAX - 1 do
      local pad = pads[i]
      if pad.connected ~= 0 and pad[field][index] then
        return true, i
      end
    end
    return false, -1
  end
end

gamepad.is_held = make_check("held", "is_held")
gamepad.is_pressed = make_check("pressed", "is_pressed")
gamepad.is_released = make_check("released", "is_released")

function gamepad.get_axis(name, slot)
  local index = lookup(axes, name, "get_axis")
  if slot ~= nil then
    if slot < 0 or slot >= MAX or not index then
      return 0, slot
    end
    local pad = pads[slot]
    if pad.connected == 0 then
      return 0, slot
    end
    return pad.axes[index], slot
  end
  if not index then
    return 0, -1
  end
  for i = 0, MAX - 1 do
    local pad = pads[i]
    if pad.connected ~= 0 then
      local value = pad.axes[index]
      if value ~= 0 then
        return value, i
      end
    end
  end
  return 0, -1
end

function gamepad.get_count()
  local count = 0
  for i = 0, MAX - 1 do
    if pads[i].connected ~= 0 then
      count = count + 1
    end
  end
  return count
end

function gamepad.is_connected(slot)
  return slot >= 0 and slot < MAX and pads[slot].connected ~= 0
end

function gamepad.get_info(slot)
  return gamepad_name(slot)
end

local DEFAULT_DURATION = 0.25

local function strength(value, fn, what)
  if type(value) ~= "number" then
    error(fn .. ": " .. what .. " must be a number between 0 and 1", 3)
  end
  if value < 0 then
    return 0
  end
  if value > 1 then
    return 1
  end
  return value
end

local function duration_ms(duration, fn)
  if duration == nil then
    duration = DEFAULT_DURATION
  elseif type(duration) ~= "number" then
    error(fn .. ": duration must be a number of seconds", 3)
  end
  if duration < 0 then
    duration = 0
  end
  return math.floor(duration * 1000 + 0.5)
end

local function each_slot(slot, triggers, a, b, ms)
  if slot ~= nil then
    if type(slot) ~= "number" or slot < 0 or slot >= MAX or pads[slot].connected == 0 then
      return false
    end
    return rumble(slot, triggers, a, b, ms)
  end
  local any = false
  for i = 0, MAX - 1 do
    if pads[i].connected ~= 0 and rumble(i, triggers, a, b, ms) then
      any = true
    end
  end
  return any
end

function gamepad.vibrate(intensity, duration, slot)
  local low, high
  if type(intensity) == "table" then
    low = strength(intensity.low or intensity[1] or 0, "vibrate", "intensity.low")
    high = strength(intensity.high or intensity[2] or 0, "vibrate", "intensity.high")
  else
    low = strength(intensity, "vibrate", "intensity")
    high = low
  end
  return each_slot(slot, false, low, high, duration_ms(duration, "vibrate"))
end

function gamepad.vibrate_triggers(left, right, duration, slot)
  left = strength(left, "vibrate_triggers", "left")
  right = strength(right == nil and left or right, "vibrate_triggers", "right")
  return each_slot(slot, true, left, right, duration_ms(duration, "vibrate_triggers"))
end

function gamepad.stop_vibration(slot)
  local motors = each_slot(slot, false, 0, 0, 0)
  local triggers = each_slot(slot, true, 0, 0, 0)
  return motors or triggers
end

function gamepad.can_vibrate(slot, kind)
  local triggers = kind == "triggers"
  if kind ~= nil and kind ~= "motors" and not triggers then
    error("can_vibrate: kind must be \\"motors\\" or \\"triggers\\"", 2)
  end
  if slot ~= nil then
    if type(slot) ~= "number" or slot < 0 or slot >= MAX or pads[slot].connected == 0 then
      return false
    end
    return can_rumble(slot, triggers)
  end
  for i = 0, MAX - 1 do
    if pads[i].connected ~= 0 and can_rumble(i, triggers) then
      return true
    end
  end
  return false
end

return gamepad
`};var Hn={Space:"space",Escape:"escape",Enter:"enter",NumpadEnter:"enter",ShiftLeft:"shift",ShiftRight:"shift",ControlLeft:"ctrl",ControlRight:"ctrl",AltLeft:"alt",AltRight:"alt",Quote:"apostrophe",Tab:"tab",ArrowUp:"up",ArrowDown:"down",ArrowLeft:"left",ArrowRight:"right",Backquote:"grave"};for(let m=1;m<=12;m++)Hn[`F${m}`]=`f${m}`;var Pr={0:0,1:1,2:2,3:3,4:9,5:10,8:4,9:6,10:7,11:8,12:11,13:12,14:13,15:14,16:5},pn={0:0,1:2,2:1},Nr={arrow:"default",default:"default",hand:"pointer",pointing_hand:"pointer",pointer:"pointer",ibeam:"text",text:"text",crosshair:"crosshair",resize_ew:"ew-resize",resize_ns:"ns-resize",not_allowed:"not-allowed"};function $t(m){return m.code.startsWith("Key")?m.code.slice(3).toLowerCase():Hn[m.code]}var $n=class{constructor(s){this.prefix=`sucata:${s}:`}key(s){return this.prefix+s.replace(/^data:\/\//,"").replace(/\/+$/,"")}read(s){return localStorage.getItem(this.key(s))}write(s,o){try{return localStorage.setItem(this.key(s),o),!0}catch{return!1}}exists(s){let o=this.key(s);if(localStorage.getItem(o)!==null)return!0;for(let c=0;c<localStorage.length;c++)if(localStorage.key(c).startsWith(`${o}/`))return!0;return!1}remove(s){let o=this.key(s);for(let c of this.keys())(c===o||c.startsWith(`${o}/`))&&localStorage.removeItem(c)}rename(s,o){let c=this.key(s),v=this.key(o);for(let y of this.keys())(y===c||y.startsWith(`${c}/`))&&(localStorage.setItem(v+y.slice(c.length),localStorage.getItem(y)),localStorage.removeItem(y))}list(s){let o=this.key(s),c=new Set;for(let v of this.keys())v.startsWith(`${o}/`)&&c.add(v.slice(o.length+1).split("/")[0]);return[...c]}keys(){let s=[];for(let o=0;o<localStorage.length;o++){let c=localStorage.key(o);c.startsWith(this.prefix)&&s.push(c)}return s}},Bn=class{constructor(s){this.options=s,this.canvas=s.canvas,this.overlay=s.overlay,this.errors=s.errors,this.maxFps=60,this.running=!1,this.lastTime=0,this.accum=0,this.fps=60,this.fpsFrames=0,this.fpsTime=0,this.padsConnected=new Set,this.warned=new Set}warn(s){this.warned.has(s)||(this.warned.add(s),console.warn(`[sucata web] ${s}`))}error(s){if(console.error(`[sucata] ${s}`),!this.errors)return;let o=document.createElement("div");for(o.textContent=s,this.errors.appendChild(o);this.errors.childElementCount>5;)this.errors.firstChild.remove();this.errors.hidden=!1}async load(){let s=await fetch(this.options.assets);if(!s.ok)throw new Error(`could not download ${this.options.assets} (${s.status})`);this.archive=new dn(await s.arrayBuffer()),this.storage=new $n(this.options.name||"game"),this.renderer=new hn(this.canvas,this.archive,c=>this.warn(c)),this.audio=new fn(this.archive,c=>this.warn(c)),this.renderer.resize(),window.addEventListener("resize",()=>this.renderer.resize());let o=new Bt.LuaFactory(this.options.wasm);this.lua=await o.createEngine({injectObjects:!1,enableProxy:!1}),this.bind(),await this.lua.doString(jt),await this.lua.doString(zt),this.frameFn=this.lua.global.get("__sucata_frame"),this.keyFn=this.lua.global.get("__sucata_key"),this.buttonFn=this.lua.global.get("__sucata_button"),this.mouseFn=this.lua.global.get("__sucata_mouse"),this.scrollFn=this.lua.global.get("__sucata_scroll"),this.charFn=this.lua.global.get("__sucata_char"),this.padFn=this.lua.global.get("__sucata_pad"),this.startFn=this.lua.global.get("__sucata_start")}readPath(s){return s.startsWith("data://")?this.storage.read(s):this.archive.text(s)}bind(){let s=this.lua.global,o=this.renderer,c=this.audio,v=this.storage,y=_=>_.startsWith("data://"),F={warn:_=>this.warn(_),error:_=>this.error(_),version:()=>Ut,runtime_source:_=>Vt[_],read:_=>this.archive.text(_)??void 0,sprite:(..._)=>o.sprite(..._),font:_=>o.font(_),preload:_=>o.preload(_),rect:(..._)=>o.rect(..._),shape:(..._)=>o.shape(..._),text:(..._)=>o.text(..._),background:(_,x,L,E)=>o.setBackground(_,x,L,E),begin_draw:(_,x,L,E)=>o.setCamera(_,x,L,E),window_size:(_,x)=>o.setGameSize(_,x),keep_aspect:_=>{o.keepAspect=_},title:_=>{document.title=_},fullscreen:_=>{_&&!document.fullscreenElement&&this.canvas.requestFullscreen?.().catch(()=>this.warn("the browser blocked fullscreen; call it after a click or key press")),!_&&document.fullscreenElement&&document.exitFullscreen()},max_fps:_=>{this.maxFps=_},mouse_visible:_=>{this.canvas.style.cursor=_?this.cursor||"default":"none"},mouse_lock:_=>{_?this.canvas.requestPointerLock?.():document.pointerLockElement&&document.exitPointerLock()},cursor:_=>{this.cursor=Nr[_]||"default",this.canvas.style.cursor=this.cursor},icon:_=>{let x=this.archive.bytesOf(_);if(!x)return;let L=document.querySelector("link[rel=icon]");L||(L=document.createElement("link"),L.rel="icon",document.head.appendChild(L)),L.href=URL.createObjectURL(new Blob([x]))},quit:()=>{this.running=!1,this.overlay.textContent="Game over",this.overlay.hidden=!1},pad_name:_=>navigator.getGamepads?.()[_]?.id??"",pad_rumble:(_,x,L,E,Z)=>{let G=navigator.getGamepads?.()[_]?.vibrationActuator;if(!G)return!1;let re=x?"trigger-rumble":"dual-rumble";if(G.effects&&!G.effects.includes(re))return!1;if(Z<=0)return G.reset?.().catch(()=>{}),!0;let Q=x?{duration:Z,leftTrigger:L,rightTrigger:E}:{duration:Z,strongMagnitude:L,weakMagnitude:E};return G.playEffect(re,Q).catch(()=>{}),!0},pad_can_rumble:(_,x)=>{let L=navigator.getGamepads?.()[_]?.vibrationActuator;if(!L)return!1;let E=x?"trigger-rumble":"dual-rumble";return L.effects?L.effects.includes(E):!x},audio_play:(_,x,L,E,Z)=>c.play(_,x,L,E,Z),audio_stop:_=>c.stop(_),audio_pause:_=>c.pause(_),audio_unpause:_=>c.unpause(_),audio_get:(_,x)=>x==="volume"?c.getVolume(_):c.getPitch(_),audio_set:(_,x,L)=>x==="volume"?c.setVolume(_,L):c.setPitch(_,L),audio_group_get:(_,x)=>x==="volume"?c.getGroupVolume(_):c.getGroupPitch(_),audio_group_set:(_,x,L)=>x==="volume"?c.setGroupVolume(_,L):c.setGroupPitch(_,L),fs_read:_=>this.readPath(_)??void 0,fs_write:(_,x)=>y(_)?v.write(_,x):(this.warn(`${_} is read-only on the web, write to data:// instead`),!1),fs_exists:_=>y(_)?v.exists(_):this.archive.has(_)||this.archive.list(_).length>0,fs_remove:_=>{y(_)&&v.remove(_)},fs_rename:(_,x)=>{y(_)&&y(x)&&v.rename(_,x)},fs_mkdir:()=>{},fs_list:_=>{let x=y(_)?v.list(_):this.archive.list(Xe(_));return x.length>0||y(_)?x.join(`
`):void 0}};for(let[_,x]of Object.entries(F))s.set(`__js_${_}`,x)}listen(){window.addEventListener("keydown",o=>{let c=$t(o);c&&(this.keyFn(c,!0),c!=="f5"&&c!=="f11"&&c!=="f12"&&o.preventDefault()),o.key.length===1&&this.charFn(o.key.codePointAt(0))}),window.addEventListener("keyup",o=>{let c=$t(o);c&&this.keyFn(c,!1)}),window.addEventListener("blur",()=>{for(let o of new Set(Object.values(Hn).concat("abcdefghijklmnopqrstuvwxyz".split(""))))this.keyFn(o,!1)});let s=o=>{let[c,v]=this.renderer.toGame(o.clientX,o.clientY);this.mouseFn(c,v)};this.canvas.addEventListener("mousemove",s),this.canvas.addEventListener("mousedown",o=>{s(o),o.button in pn&&this.buttonFn(pn[o.button],!0)}),window.addEventListener("mouseup",o=>{o.button in pn&&this.buttonFn(pn[o.button],!1)}),this.canvas.addEventListener("contextmenu",o=>o.preventDefault()),this.canvas.addEventListener("wheel",o=>{this.scrollFn(-Math.sign(o.deltaX),-Math.sign(o.deltaY)),o.preventDefault()},{passive:!1})}pollGamepads(){let s=navigator.getGamepads?navigator.getGamepads():[];for(let o=0;o<8;o++){let c=s[o];if(!c||!c.connected){this.padsConnected.has(o)&&(this.padsConnected.delete(o),this.padFn(o,0,0,0,0,0,0,0,0));continue}this.padsConnected.add(o);let v=0;c.buttons.forEach((x,L)=>{let E=Pr[L];E!==void 0&&x.pressed&&(v|=1<<E)});let y=c.axes,F=c.buttons[6]?c.buttons[6].value:0,_=c.buttons[7]?c.buttons[7].value:0;this.padFn(o,1,v,y[0]||0,y[1]||0,y[2]||0,y[3]||0,F,_)}}start(){this.listen(),this.startFn()&&(this.running=!0,this.lastTime=performance.now(),requestAnimationFrame(s=>this.tick(s)))}tick(s){if(!this.running)return;requestAnimationFrame(c=>this.tick(c));let o=(s-this.lastTime)/1e3;if(this.maxFps>0){if(this.accum+=o,this.accum<1/this.maxFps-.002){this.lastTime=s;return}o=this.accum,this.accum=0}this.lastTime=s,o=Math.min(Math.max(o,.001),.1),this.fpsFrames++,this.fpsTime+=o,this.fpsTime>=.5&&(this.fps=Math.round(this.fpsFrames/this.fpsTime),this.fpsFrames=0,this.fpsTime=0),this.pollGamepads(),this.renderer.layout();try{this.frameFn(o,this.fps,this.renderer.gameWidth,this.renderer.gameHeight)}catch(c){this.error(String(c&&c.message?c.message:c))}this.renderer.frame()}};async function Dr(m){let s=new Bn(m),o=m.overlay;try{await s.load()}catch(v){o.textContent=`Could not start the game: ${v.message}`,console.error(v);return}o.textContent=m.startText||"Click to play",o.classList.add("ready");let c=()=>{o.hidden=!0,s.audio.unlock(),s.start()};return o.addEventListener("click",c,{once:!0}),s}return Ir(Ur);})();
