import { EntryItem, type EntryItemProps } from '@/components/EntryItem';
import { formatDateRange } from '@/lib/dates';
import type { Experience } from '@/types';

type Props = Pick<EntryItemProps, 'isLast' | 'onEdit' | 'onDelete'> & { item: Experience };

export function ExperienceItem({ item, ...actions }: Props) {
  return (
    <EntryItem
      heading={item.jobTitle}
      subheading={item.company}
      period={formatDateRange(item.startDate, item.endDate, item.current)}
      description={item.description}
      current={item.current}
      {...actions}
    />
  );
}
