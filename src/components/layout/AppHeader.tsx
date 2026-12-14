import type { ReactNode } from "react";
import { AdminModeSwitch } from "./AdminModeSwitch";
import styles from "./AppHeader.module.css";

interface AppHeaderProps {
  title: string;
  right?: ReactNode;
  back?: ReactNode;
  // Screens with their own admin-related switch (e.g. player view ↔ admin view of one termin).
  hideAdminSwitch?: boolean;
}

// Top-level screens get an iOS-style large title that scrolls away while the
// bar turns translucent and shows the compact title; screens with a back
// button keep the compact bar throughout.
export function AppHeader({ title, right, back, hideAdminSwitch }: AppHeaderProps) {
  if (back) {
    return (
      <div className={styles.header}>
        <div className={styles.withBack}>
          {back}
          <div className={styles.title}>{title}</div>
        </div>
        {right}
      </div>
    );
  }

  return (
    <>
      <div className={`${styles.header} ${styles.headerLarge} ${right ? "" : styles.noRight}`}>
        <div className={`${styles.title} ${styles.compactTitle}`}>{title}</div>
        {right}
        {/* Admin mode without own header controls: title + switch share one slim bar. */}
        {!right && !hideAdminSwitch && (
          <span className={styles.adminInBar}>
            <AdminModeSwitch />
          </span>
        )}
      </div>
      <div className={`${styles.largeTitleWrap} ${right ? "" : styles.noRightWrap}`}>
        <h1 className={styles.largeTitle}>{title}</h1>
        {!hideAdminSwitch && <AdminModeSwitch />}
      </div>
    </>
  );
}
