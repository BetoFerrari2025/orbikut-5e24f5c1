export function safeDestination(value: string | null | undefined) {
 if(!value || !value.startsWith('/') || value.startsWith('//') || value.includes('\\'))return '/';
 if(!/^\/(?:post\/[0-9a-f-]{36}|community\/achadinhos-vip)(?:\?[^#]*)?$/i.test(value))return '/';
 return value;
}
