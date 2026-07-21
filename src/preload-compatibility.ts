/**
 * React's development RSC hydration can assign `stylesheet` to a preload's
 * `as` property after the server response has been normalized. Chromium rejects
 * that value (`style` is the valid destination), so normalize both DOM assignment
 * paths before hydration starts. Production output does not include this shim.
 */
export const preloadCompatibilityScript = `(()=>{const descriptor=Object.getOwnPropertyDescriptor(HTMLLinkElement.prototype,'as');if(descriptor?.get&&descriptor.set){Object.defineProperty(HTMLLinkElement.prototype,'as',{...descriptor,set(value){descriptor.set.call(this,value==='stylesheet'?'style':value)}})}const setAttribute=Element.prototype.setAttribute;Element.prototype.setAttribute=function(name,value){return setAttribute.call(this,this instanceof HTMLLinkElement&&name.toLowerCase()==='as'&&value==='stylesheet'?'as':name,this instanceof HTMLLinkElement&&name.toLowerCase()==='as'&&value==='stylesheet'?'style':value)}})();`;
