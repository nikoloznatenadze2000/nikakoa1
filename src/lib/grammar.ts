/** Both names of a topic, once each: some Georgian titles already start with the English one. */
export const topicName = ({ titleKa, titleEn }: { titleKa: string; titleEn: string }) => (titleKa.includes(titleEn) ? titleKa : `${titleKa} (${titleEn})`);
