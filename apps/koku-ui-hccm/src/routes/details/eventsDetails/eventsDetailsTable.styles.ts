import type React from 'react';
import { styles as tableStyles } from 'routes/components/dataTable/dataTable.styles';

export const styles = {
  infoArrowDesc: {
    ...tableStyles.infoArrow,
    ...tableStyles.infoArrowDesc,
  },
} as { [className: string]: React.CSSProperties };
