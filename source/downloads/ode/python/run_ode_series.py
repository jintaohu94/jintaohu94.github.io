"""运行本系列 10 个独立实验，输出到当前文件旁的 output 目录。"""
import ode01_basic
import ode02_order
import ode03_rk4
import ode04_newton
import ode05_gauss
import ode06_adams
import ode07_startup
import ode08_corrector
import ode09_stability
import ode10_stepsize


if __name__ == '__main__':
    jobs = [
        ode01_basic,
        ode02_order,
        ode03_rk4,
        ode04_newton,
        ode05_gauss,
        ode06_adams,
        ode07_startup,
        ode08_corrector,
        ode09_stability,
        ode10_stepsize,
    ]
    for i, lesson in enumerate(jobs, 1):
        print(f'\n--- {i:02d}  {lesson.__name__} ---')
        lesson.main()
