import { Picker } from "emoji-picker-element";
import ja from "emoji-picker-element/i18n/ja";

export const emojiPicker = new Picker({
	i18n: ja,
	locale: "ja",
	dataSource:
		"https://cdn.jsdelivr.net/npm/emoji-picker-element-data@^1/ja/emojibase/data.json",
});

export function pickEmojis(text: string): string[] {
	const emojis: string[] = [];
	for (const { segment } of new Intl.Segmenter().segment(text)) {
		if (
			emojis.length < 5 &&
			/\p{Extended_Pictographic}|\p{Regional_Indicator}/u.test(segment)
		) {
			emojis.push(segment);
		}
	}
	return emojis;
}
