import styles from "./Skeleton.module.css"

export default function Skeleton() {
  return (
    <div className={styles.skeleton}>
      <div className={styles.header}>
        <div className={`${styles.bar} ${styles.avatar}`} />
        <div className={styles.headerLines}>
          <div className={`${styles.bar} ${styles.lineWide}`} />
          <div className={`${styles.bar} ${styles.lineMedium}`} />
        </div>
      </div>
      <div className={styles.body}>
        <div className={`${styles.bar} ${styles.lineFull}`} />
        <div className={`${styles.bar} ${styles.lineFull}`} />
        <div className={`${styles.bar} ${styles.lineShort}`} />
      </div>
    </div>
  )
}
