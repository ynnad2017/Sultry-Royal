import { z } from 'zod/v3';
import { signedInFn } from 'zitejs/start';

const LOGO = 'https://images.fillout.com/orgid-829516/flowpublicid-dvc5hd1lfz/widgetid-default/twuQoyu7xo7SZ4K2AFGynB/pasted-image-1793884805604-42jbs7rh.jpeg';
const TY1 = 'https://images.fillout.com/orgid-829516/flowpublicid-dvc5hd1lfz/widgetid-default/qkZ5LXosrXFzwyq6Y4NUHp/pasted-image-1793908035682-6r4asz81.jpeg';
const TY2 = 'https://images.fillout.com/orgid-829516/flowpublicid-dvc5hd1lfz/widgetid-default/aH1ZnK3UGKnWQAMeADk9E2/pasted-image-1793908035736-zgz2r9j1.jpeg';
const TEMPLATE = 'https://images.fillout.com/orgid-829516/flowpublicid-dvc5hd1lfz/widgetid-default/vRG2tn4sJLHd4WD7XumbUW/pasted-image-1793886074084-q5uzwsj6.png';

export const getLogoData = signedInFn({
  method: 'POST',
  description: 'Returns the SR logo or confirmation card template as a data URL for drawing',
})
  .validator(z.object({ which: z.enum(['logo', 'template', 'ty1', 'ty2']).optional(), url: z.string().optional() }))
  .handler(async ({ data: input }) => {
    if (input.url && !input.url.startsWith('https://images.fillout.com/orgid-829516/')) throw new Error('Image not allowed');
    const isTpl = input.which === 'template' || !!input.url;
    const buf = new Uint8Array(await (await fetch(input.url ? input.url : isTpl ? TEMPLATE : input.which === 'ty1' ? TY1 : input.which === 'ty2' ? TY2 : LOGO)).arrayBuffer());
    let bin = '';
    for (let i = 0; i < buf.length; i += 0x8000) bin += String.fromCharCode(...buf.subarray(i, i + 0x8000));
    return { dataUrl: `data:image/${input.url ? (input.url.endsWith('.png') ? 'png' : 'jpeg') : isTpl ? 'png' : 'jpeg'};base64,${btoa(bin)}` };
  });
