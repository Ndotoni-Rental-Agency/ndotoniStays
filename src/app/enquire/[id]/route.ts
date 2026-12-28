import { NextRequest, NextResponse } from 'next/server';
const MONTHS = {
  en: ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December'],
  sw: ['Januari', 'Februari', 'Machi', 'Aprili', 'Mei', 'Juni', 'Julai', 'Agosti', 'Septemba', 'Oktoba', 'Novemba', 'Desemba'],
};

/** "29 December 2026", or undefined for anything that isn't a real YYYY-MM-DD date. */
function readableDate(value: string | null, lang: 'en' | 'sw'): string | undefined {
  if (!value || !/^\d{4}-\d{2}-\d{2}$/.test(value)) return undefined;
  const date = new Date(`${value}T00:00:00Z`);
  if (Number.isNaN(date.getTime()) || date.toISOString().slice(0, 10) !== value) return undefined;
  return `${date.getUTCDate()} ${MONTHS[lang][date.getUTCMonth()]} ${date.getUTCFullYear()}`;
}

/** The dates and guests picked on the page. The WhatsApp bot reads these and answers with the price. */
function stayDetails(params: URLSearchParams, sw: boolean): string {
  const lang = sw ? 'sw' : 'en';
  const checkIn = readableDate(params.get('checkIn'), lang);
  const checkOut = readableDate(params.get('checkOut'), lang);
  if (!checkIn || !checkOut || params.get('checkOut')! <= params.get('checkIn')!) return '';
  const guests = /^[1-9]\d?$/.test(params.get('guests') || '') ? Number(params.get('guests')) : undefined;
  const people = !guests ? '' : sw ? `, wageni ${guests}` : `, ${guests} guest${guests === 1 ? '' : 's'}`;
  return `${checkIn} ${sw ? 'hadi' : 'to'} ${checkOut}${people}`;
}

/** Public promotion link: a stable, readable URL that opens the exact stay in our WhatsApp bot. */
export async function GET(request: NextRequest, { params }: { params: { id: string } }) {
  if (!/^[A-Za-z0-9_-]{1,128}$/.test(params.id)) return new NextResponse('Invalid stay reference', { status: 400 });
  const phone = (process.env.NEXT_PUBLIC_WHATSAPP_NUMBER || '255790720329').replace(/\D/g, '');
  if (!/^[1-9]\d{9,14}$/.test(phone)) return new NextResponse('WhatsApp enquiry is temporarily unavailable.', { status: 503 });
  const sw = request.nextUrl.searchParams.get('lang') === 'sw';
  const text = `${sw ? 'Habari Ndotoni! Nimevutiwa na stay hii.' : 'Hi Ndotoni! I am interested in this stay.'}\nNDOTONI-STAY:${params.id}\nhttps://www.ndotonistays.com/property/${params.id}\n${sw ? 'Tarehe na wageni wangu:' : 'My dates and guests:'} ${stayDetails(request.nextUrl.searchParams, sw)}`;
  const response = NextResponse.redirect(`https://wa.me/${phone}?text=${encodeURIComponent(text)}`, 307);
  response.headers.set('Cache-Control', 'no-store'); return response;
}
