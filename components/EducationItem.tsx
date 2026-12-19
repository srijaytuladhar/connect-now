import { EntryItem, type EntryItemProps } from '@/components/EntryItem';
import { formatDateRange } from '@/lib/dates';
import type { Education } from '@/types';

type Props = Pick<EntryItemProps, 'isLast' | 'onEdit' | 'onDelete'> & { item: Education };

export function EducationItem({ item, ...actions }: Props) {
  return (
    <EntryItem
      heading={item.degree}
      subheading={item.institution}
      period={formatDateRange(item.startDate, item.endDate, item.current)}
      current={item.current}
      {...actions}
    />
  );
}
