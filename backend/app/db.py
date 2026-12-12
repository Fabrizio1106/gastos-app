import logging
import os

import psycopg

logger = logging.getLogger(__name__)


def check_db() -> bool:
    """
    Comprueba la conectividad con PostgreSQL.

    Returns:
        bool: True si la conexión funciona; False en caso contrario.
    """
    try:
        host = os.environ["DB_HOST"]
        port = int(os.environ["DB_PORT"])
        user = os.environ["POSTGRES_USER"]
        password = os.environ["POSTGRES_PASSWORD"]
        database = os.environ["POSTGRES_DB"]

        with (
            psycopg.connect(
                host=host,
                port=port,
                user=user,
                password=password,
                dbname=database,
                connect_timeout=2,
            ) as conn,
            conn.cursor() as cur,
        ):
            cur.execute("SELECT 1")
            cur.fetchone()

        return True

    except Exception as exc:
        # No registrar str(exc), repr(exc) ni exc_info=True:
        # podrían revelar la contraseña.
        logger.error(
            "Database health check failed. Exception type: %s",
            type(exc).__name__,
        )
        return False
